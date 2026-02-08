from decimal import Decimal
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import text
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, timedelta
from ..database import get_db_connection
from .auth import get_current_user
import random
import string

def get_price_multiplier(plan_type: str) -> Decimal:
    """Get price multiplier based on subscription plan"""
    multiplier_map = {
        "week": Decimal("0.10"),
        "month": Decimal("0.25"),
        "half_year": Decimal("0.60"),
        "year": Decimal("1.00")
    }
    return multiplier_map.get(plan_type, Decimal("1.00"))


router = APIRouter(prefix="/api/v1/orders", tags=["orders"])

class BillingInfo(BaseModel):
    full_name: str
    company_name: Optional[str] = None
    email: EmailStr
    phone: str
    address: str
    city: str
    state: str
    pin_code: str
    country: str = "India"
    gstin: Optional[str] = None

class SubscriptionPlan(BaseModel):
    duration_type: str  # "week", "month", "half_year", "year"
    duration_months: int

class CheckoutRequest(BaseModel):
    billing_info: BillingInfo
    payment_method: str  # "card", "upi", "netbanking"
    subscription_plan: SubscriptionPlan
    cart_item_ids: List[int]

def generate_order_number():
    """Generate unique order number like SO-00001"""
    timestamp = datetime.now().strftime("%y%m%d")
    random_part = ''.join(random.choices(string.digits, k=4))
    return f"SO-{timestamp}{random_part}"

def generate_invoice_number():
    """Generate unique invoice number"""
    timestamp = datetime.now().strftime("%y%m%d")
    random_part = ''.join(random.choices(string.digits, k=4))
    return f"INV-{timestamp}{random_part}"

def calculate_subscription_validity(plan: SubscriptionPlan):
    """Calculate subscription end date based on plan"""
    start_date = datetime.now()
    
    duration_map = {
        "week": 0.25,
        "month": 1,
        "half_year": 6,
        "year": 12
    }
    
    months = duration_map.get(plan.duration_type, 12) # Default to 1 year if unknown
    end_date = start_date + timedelta(days=int(months * 30))
    
    return start_date, end_date

from fastapi import APIRouter, HTTPException, Depends

@router.post("/checkout")
async def create_order(request: CheckoutRequest, current_user: dict = Depends(get_current_user)):
    """Process checkout and create order with invoice"""
    conn = get_db_connection()
    
    try:
        # Get cart items
        if not request.cart_item_ids:
             raise HTTPException(status_code=400, detail="No items selected for checkout")

        # Manually construct IN clause to avoid SQLAlchemy/Driver array binding issues
        cart_ids_str = ",".join(str(item_id) for item_id in request.cart_item_ids)
        
        cart_result = conn.execute(text(f"""
            SELECT ci.cart_item_id, ci.product_id, p.name, p.base_price, p.discount_amount, p.tax_amount, p.total_amount
            FROM cart_items ci
            JOIN products p ON ci.product_id = p.product_id
            WHERE ci.user_id = :user_id AND ci.cart_item_id IN ({cart_ids_str})
        """), {"user_id": current_user["user_id"]})
        
        cart_items = [dict(row._mapping) for row in cart_result]
        
        if not cart_items:
            raise HTTPException(status_code=400, detail="No valid cart items found")
            
        # Clear cart items query needs update too
        clear_cart_ids = request.cart_item_ids
        
        # Calculate totals
        multiplier = get_price_multiplier(request.subscription_plan.duration_type)
        
        subtotal = sum((item["base_price"] - item["discount_amount"]) * multiplier for item in cart_items)
        tax_amount = sum(item["tax_amount"] * multiplier for item in cart_items)
        total_amount = sum(item["total_amount"] * multiplier for item in cart_items)
        
        # Create billing profile
        billing_result = conn.execute(text("""
            INSERT INTO billing_profiles 
            (user_id, full_name, company_name, email, phone, address, city, state, pin_code, country, gstin)
            VALUES (:user_id, :full_name, :company_name, :email, :phone, :address, :city, :state, :pin_code, :country, :gstin)
            RETURNING billing_profile_id
        """), {
            "user_id": current_user["user_id"],
            **request.billing_info.dict()
        })
        
        billing_profile_id = billing_result.fetchone()[0]
        
        # Generate order number and transaction ID
        order_number = generate_order_number()
        transaction_id = f"TXN-{datetime.now().strftime('%Y%m%d%H%M%S')}-{random.randint(1000, 9999)}"
        
        # Create order
        order_result = conn.execute(text("""
            INSERT INTO orders 
            (order_number, user_id, billing_profile_id, subtotal, tax_amount, total_amount, 
             payment_method, payment_status, transaction_id, order_status)
            VALUES (:order_number, :user_id, :billing_profile_id, :subtotal, :tax_amount, :total_amount,
                    :payment_method, 'COMPLETED', :transaction_id, 'COMPLETED')
            RETURNING order_id
        """), {
            "order_number": order_number,
            "user_id": current_user["user_id"],
            "billing_profile_id": billing_profile_id,
            "subtotal": subtotal,
            "tax_amount": tax_amount,
            "total_amount": total_amount,
            "payment_method": request.payment_method,
            "transaction_id": transaction_id
        })
        
        order_id = order_result.fetchone()[0]
        
        # Create order items and enrollments
        start_date, end_date = calculate_subscription_validity(request.subscription_plan)
        
        for item in cart_items:
            # Create order item
            conn.execute(text("""
                INSERT INTO order_items (order_id, product_id, product_name, price, quantity)
                VALUES (:order_id, :product_id, :product_name, :price, 1)
            """), {
                "order_id": order_id,
                "product_id": item["product_id"],
                "product_name": item["name"],
                "price": item["total_amount"] * multiplier
            })
            
            # Get total lessons for the course
            lessons_count = conn.execute(text("""
                SELECT COUNT(*) FROM course_lessons cl
                JOIN course_modules cm ON cl.module_id = cm.module_id
                WHERE cm.product_id = :product_id
            """), {"product_id": item["product_id"]}).fetchone()[0]
            
            # Create enrollment
            conn.execute(text("""
                INSERT INTO enrollments 
                (user_id, product_id, order_id, total_lessons, enrolled_at, valid_until)
                VALUES (:user_id, :product_id, :order_id, :total_lessons, NOW(), :valid_until)
            """), {
                "user_id": current_user["user_id"],
                "product_id": item["product_id"],
                "order_id": order_id,
                "total_lessons": lessons_count,
                "valid_until": end_date
            })
        
        # Generate invoice
        invoice_number = generate_invoice_number()
        invoice_result = conn.execute(text("""
            INSERT INTO invoices 
            (invoice_number, order_id, user_id, billing_profile_id, subtotal, tax_amount, total_amount, status)
            VALUES (:invoice_number, :order_id, :user_id, :billing_profile_id, :subtotal, :tax_amount, :total_amount, 'PAID')
            RETURNING invoice_id
        """), {
            "invoice_number": invoice_number,
            "order_id": order_id,
            "user_id": current_user["user_id"],
            "billing_profile_id": billing_profile_id,
            "subtotal": subtotal,
            "tax_amount": tax_amount,
            "total_amount": total_amount
        })
        
        invoice_id = invoice_result.fetchone()[0]
        
        # Create invoice items
        for item in cart_items:
            conn.execute(text("""
                INSERT INTO invoice_items (invoice_id, product_name, description, quantity, unit_price, amount)
                VALUES (:invoice_id, :product_name, :description, 1, :unit_price, :amount)
            """), {
                "invoice_id": invoice_id,
                "product_name": item["name"],
                "description": f"Subscription: {request.subscription_plan.duration_type}",
                "unit_price": item["total_amount"] * multiplier,
                "amount": item["total_amount"] * multiplier
            })
        
        # Clear cart items
        conn.execute(text(f"""
            DELETE FROM cart_items WHERE cart_item_id IN ({cart_ids_str})
        """))
        
        conn.commit()
        
        return {
            "success": True,
            "order_id": order_id,
            "order_number": order_number,
            "invoice_id": invoice_id,
            "invoice_number": invoice_number,
            "transaction_id": transaction_id,
            "total_amount": float(total_amount),
            "subscription_valid_until": end_date.isoformat()
        }
        
    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Checkout failed: {str(e)}")
    finally:
        conn.close()

@router.get("/")
async def get_user_orders(current_user: dict = Depends(get_current_user)):
    """Get all orders for current user"""
    conn = get_db_connection()
    
    result = conn.execute(text("""
        SELECT 
            o.order_id,
            o.order_number,
            o.subtotal,
            o.tax_amount,
            o.total_amount,
            o.payment_method,
            o.payment_status,
            o.transaction_id,
            o.created_at,
            COUNT(oi.order_item_id) as item_count
        FROM orders o
        LEFT JOIN order_items oi ON o.order_id = oi.order_id
        WHERE o.user_id = :user_id
        GROUP BY o.order_id
        ORDER BY o.created_at DESC
    """), {"user_id": current_user["user_id"]})
    
    orders = [dict(row._mapping) for row in result]
    conn.close()
    
    return {"orders": orders}

@router.get("/{order_id}")
async def get_order_detail(order_id: int, current_user: dict = Depends(get_current_user)):
    """Get detailed order information"""
    conn = get_db_connection()
    
    # Get order details
    order_result = conn.execute(text("""
        SELECT 
            o.*,
            i.invoice_id,
            bp.full_name, bp.company_name, bp.email, bp.phone,
            bp.address, bp.city, bp.state, bp.pin_code, bp.country, bp.gstin
        FROM orders o
        JOIN billing_profiles bp ON o.billing_profile_id = bp.billing_profile_id
        LEFT JOIN invoices i ON o.order_id = i.order_id
        WHERE o.order_id = :order_id AND o.user_id = :user_id
    """), {"order_id": order_id, "user_id": current_user["user_id"]})
    
    order = order_result.fetchone()
    if not order:
        conn.close()
        raise HTTPException(status_code=404, detail="Order not found")
    
    order_data = dict(order._mapping)
    
    # Get order items
    items_result = conn.execute(text("""
        SELECT * FROM order_items WHERE order_id = :order_id
    """), {"order_id": order_id})
    
    order_data["items"] = [dict(row._mapping) for row in items_result]
    
    conn.close()
    return order_data
