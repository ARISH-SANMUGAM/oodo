from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import text
from pydantic import BaseModel, EmailStr
from typing import Optional
from ..database import get_db_connection
from .auth import get_current_user

router = APIRouter(prefix="/api/v1/profile", tags=["profile"])

class UpdateProfileRequest(BaseModel):
    full_name: Optional[str] = None
    phone: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None

@router.get("/")
async def get_profile(current_user: dict = Depends(get_current_user)):
    """Get current user profile"""
    conn = get_db_connection()
    
    result = conn.execute(text("""
        SELECT 
            user_id,
            full_name,
            email,
            phone,
            bio,
            avatar_url,
            is_verified,
            created_at
        FROM users
        WHERE user_id = :user_id
    """), {"user_id": current_user["user_id"]})
    
    user = result.fetchone()
    conn.close()
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return dict(user._mapping)

@router.put("/")
async def update_profile(request: UpdateProfileRequest, current_user: dict = Depends(get_current_user)):
    """Update user profile"""
    conn = get_db_connection()
    
    update_fields = []
    params = {"user_id": current_user["user_id"]}
    
    if request.full_name is not None:
        update_fields.append("full_name = :full_name")
        params["full_name"] = request.full_name
    
    if request.phone is not None:
        update_fields.append("phone = :phone")
        params["phone"] = request.phone
    
    if request.bio is not None:
        update_fields.append("bio = :bio")
        params["bio"] = request.bio
    
    if request.avatar_url is not None:
        update_fields.append("avatar_url = :avatar_url")
        params["avatar_url"] = request.avatar_url
    
    if not update_fields:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    update_fields.append("updated_at = NOW()")
    
    query = f"""
        UPDATE users
        SET {', '.join(update_fields)}
        WHERE user_id = :user_id
    """
    
    conn.execute(text(query), params)
    conn.commit()
    conn.close()
    
    return {"message": "Profile updated successfully"}

@router.get("/stats")
async def get_profile_stats(current_user: dict = Depends(get_current_user)):
    """Get user learning statistics"""
    conn = get_db_connection()
    
    # Get enrollment stats
    stats_result = conn.execute(text("""
        SELECT 
            COUNT(*) as total_enrollments,
            SUM(CASE WHEN progress_percentage >= 100 THEN 1 ELSE 0 END) as completed_courses,
            SUM(CASE WHEN progress_percentage > 0 AND progress_percentage < 100 THEN 1 ELSE 0 END) as in_progress_courses,
            COALESCE(SUM(completed_lessons), 0) as total_lessons_completed
        FROM enrollments
        WHERE user_id = :user_id
    """), {"user_id": current_user["user_id"]})
    
    stats = dict(stats_result.fetchone()._mapping)
    
    # Get total learning hours
    hours_result = conn.execute(text("""
        SELECT COALESCE(SUM(p.duration_hours * e.progress_percentage / 100), 0) as learning_hours
        FROM enrollments e
        JOIN products p ON e.product_id = p.product_id
        WHERE e.user_id = :user_id
    """), {"user_id": current_user["user_id"]})
    
    learning_hours = hours_result.fetchone()[0]
    
    # Get total spent
    spent_result = conn.execute(text("""
        SELECT COALESCE(SUM(total_amount), 0) as total_spent
        FROM orders
        WHERE user_id = :user_id AND payment_status = 'COMPLETED'
    """), {"user_id": current_user["user_id"]})
    
    total_spent = spent_result.fetchone()[0]
    
    conn.close()
    
    return {
        "total_enrollments": stats["total_enrollments"],
        "completed_courses": stats["completed_courses"],
        "in_progress_courses": stats["in_progress_courses"],
        "total_lessons_completed": stats["total_lessons_completed"],
        "learning_hours": float(learning_hours),
        "total_spent": float(total_spent)
    }
