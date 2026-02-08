from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import text
from pydantic import BaseModel
from typing import Optional
from ..database import get_db_connection
from .auth import get_current_user

router = APIRouter(prefix="/api/v1/cart", tags=["cart"])

class AddToCartRequest(BaseModel):
    product_id: int
    session_id: Optional[str] = None

@router.get("/")
async def get_cart(current_user: dict = Depends(get_current_user)):
    """Get user's cart items"""
    conn = get_db_connection()
    
    result = conn.execute(text("""
        SELECT 
            ci.cart_item_id,
            ci.product_id,
            p.name,
            p.description,
            p.thumbnail_url,
            p.instructor_name,
            p.duration_hours,
            p.rating,
            p.base_price,
            p.mrp,
            p.discount_amount,
            p.tax_amount,
            p.total_amount,
            ci.added_at
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.product_id
        WHERE ci.user_id = :user_id
        ORDER BY ci.added_at DESC
    """), {"user_id": current_user["user_id"]})
    
    items = [dict(row._mapping) for row in result]
    
    # Calculate totals
    subtotal = sum(item["base_price"] for item in items)
    total_discount = sum(item["discount_amount"] for item in items)
    total_tax = sum(item["tax_amount"] for item in items)
    total = sum(item["total_amount"] for item in items)
    
    conn.close()
    
    return {
        "items": items,
        "summary": {
            "subtotal": float(subtotal),
            "discount": float(total_discount),
            "tax": float(total_tax),
            "total": float(total)
        }
    }

@router.post("/add")
async def add_to_cart(request: AddToCartRequest, current_user: dict = Depends(get_current_user)):
    """Add course to cart"""
    conn = get_db_connection()
    
    # Check if course exists and is active
    course_check = conn.execute(text("""
        SELECT product_id FROM products 
        WHERE product_id = :product_id AND is_active = TRUE
    """), {"product_id": request.product_id})
    
    if not course_check.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Course not found")
    
    # Check if already enrolled
    enrollment_check = conn.execute(text("""
        SELECT enrollment_id FROM enrollments
        WHERE user_id = :user_id AND product_id = :product_id
    """), {"user_id": current_user["user_id"], "product_id": request.product_id})
    
    if enrollment_check.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Already enrolled in this course")
    
    # Check if already in cart
    cart_check = conn.execute(text("""
        SELECT cart_item_id FROM cart_items
        WHERE user_id = :user_id AND product_id = :product_id
    """), {"user_id": current_user["user_id"], "product_id": request.product_id})
    
    if cart_check.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Course already in cart")
    
    # Add to cart
    conn.execute(text("""
        INSERT INTO cart_items (user_id, product_id)
        VALUES (:user_id, :product_id)
    """), {"user_id": current_user["user_id"], "product_id": request.product_id})
    
    conn.commit()
    conn.close()
    
    return {"message": "Course added to cart successfully"}

@router.delete("/{cart_item_id}")
async def remove_from_cart(cart_item_id: int, current_user: dict = Depends(get_current_user)):
    """Remove item from cart"""
    conn = get_db_connection()
    
    result = conn.execute(text("""
        DELETE FROM cart_items
        WHERE cart_item_id = :cart_item_id AND user_id = :user_id
    """), {"cart_item_id": cart_item_id, "user_id": current_user["user_id"]})
    
    conn.commit()
    
    if result.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Cart item not found")
    
    conn.close()
    return {"message": "Item removed from cart"}

@router.delete("/clear")
async def clear_cart(current_user: dict = Depends(get_current_user)):
    """Clear all items from cart"""
    conn = get_db_connection()
    
    conn.execute(text("""
        DELETE FROM cart_items WHERE user_id = :user_id
    """), {"user_id": current_user["user_id"]})
    
    conn.commit()
    conn.close()
    
    return {"message": "Cart cleared successfully"}
