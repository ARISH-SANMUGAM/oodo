from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy import text
from ..database import get_db_connection
from .auth import get_current_user

router = APIRouter(prefix="/api/v1/enrollments", tags=["enrollments"])

@router.get("/user/{user_id}")
async def get_user_enrollments(user_id: int, current_user: dict = Depends(get_current_user)):
    """Get all enrollments for a user"""
    if current_user["user_id"] != user_id and current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Access denied")
    
    conn = get_db_connection()
    
    result = conn.execute(text("""
        SELECT 
            e.enrollment_id,
            e.progress_percentage,
            e.completed_lessons,
            e.total_lessons,
            e.last_accessed_at,
            e.enrolled_at,
            e.completed_at,
            e.valid_until,
            p.product_id,
            p.name,
            p.description,
            p.category,
            p.level,
            p.instructor_name,
            p.instructor_bio,
            p.instructor_avatar,
            p.duration_hours,
            p.rating,
            p.student_count,
            p.thumbnail_url,
            p.base_price,
            p.mrp
        FROM enrollments e
        JOIN products p ON e.product_id = p.product_id
        WHERE e.user_id = :user_id
        ORDER BY e.enrolled_at DESC
    """), {"user_id": user_id})
    
    enrollments = []
    for row in result:
        row_dict = dict(row._mapping)
        enrollment = {
            "enrollment_id": row_dict["enrollment_id"],
            "progress_percentage": float(row_dict["progress_percentage"]),
            "completed_lessons": row_dict["completed_lessons"],
            "total_lessons": row_dict["total_lessons"],
            "last_accessed_at": row_dict["last_accessed_at"],
            "enrolled_at": row_dict["enrolled_at"],
            "completed_at": row_dict["completed_at"],
            "valid_until": row_dict["valid_until"],
            "product": {
                "product_id": row_dict["product_id"],
                "name": row_dict["name"],
                "description": row_dict["description"],
                "category": row_dict["category"],
                "level": row_dict["level"],
                "instructor_name": row_dict["instructor_name"],
                "instructor_bio": row_dict["instructor_bio"],
                "instructor_avatar": row_dict["instructor_avatar"],
                "duration_hours": float(row_dict["duration_hours"]),
                "rating": float(row_dict["rating"]),
                "student_count": row_dict["student_count"],
                "thumbnail_url": row_dict["thumbnail_url"],
                "base_price": float(row_dict["base_price"]),
                "mrp": float(row_dict["mrp"]) if row_dict["mrp"] else None
            }
        }
        enrollments.append(enrollment)
    
    conn.close()
    return {"enrollments": enrollments}

@router.get("/{enrollment_id}/progress")
async def get_enrollment_progress(enrollment_id: int, current_user: dict = Depends(get_current_user)):
    """Get detailed progress for an enrollment"""
    conn = get_db_connection()
    
    # Get enrollment with course details
    enrollment_result = conn.execute(text("""
        SELECT 
            e.*,
            p.name as course_name,
            p.product_id
        FROM enrollments e
        JOIN products p ON e.product_id = p.product_id
        WHERE e.enrollment_id = :enrollment_id AND e.user_id = :user_id
    """), {"enrollment_id": enrollment_id, "user_id": current_user["user_id"]})
    
    enrollment = enrollment_result.fetchone()
    if not enrollment:
        conn.close()
        raise HTTPException(status_code=404, detail="Enrollment not found")
    
    enrollment_data = dict(enrollment._mapping)
    
    # Get modules with lesson completion status
    modules_result = conn.execute(text("""
        SELECT 
            cm.module_id,
            cm.title,
            cm.description,
            cm.order_index,
            cm.duration_minutes,
            COUNT(cl.lesson_id) as total_lessons
        FROM course_modules cm
        LEFT JOIN course_lessons cl ON cm.module_id = cl.module_id
        WHERE cm.product_id = :product_id
        GROUP BY cm.module_id
        ORDER BY cm.order_index
    """), {"product_id": enrollment_data["product_id"]})
    
    modules = [dict(row._mapping) for row in modules_result]
    
    conn.close()
    
    enrollment_data["modules"] = modules
    return enrollment_data

@router.post("/{enrollment_id}/update-progress")
async def update_enrollment_progress(
    enrollment_id: int,
    completed_lessons: int,
    current_user: dict = Depends(get_current_user)
):
    """Update enrollment progress"""
    conn = get_db_connection()
    
    # Get total lessons
    total_result = conn.execute(text("""
        SELECT total_lessons FROM enrollments
        WHERE enrollment_id = :enrollment_id AND user_id = :user_id
    """), {"enrollment_id": enrollment_id, "user_id": current_user["user_id"]})
    
    total_row = total_result.fetchone()
    if not total_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Enrollment not found")
    
    total_lessons = total_row[0]
    progress_percentage = (completed_lessons / total_lessons * 100) if total_lessons > 0 else 0
    
    # Update enrollment
    conn.execute(text("""
        UPDATE enrollments
        SET completed_lessons = :completed_lessons,
            progress_percentage = :progress_percentage,
            last_accessed_at = NOW(),
            completed_at = CASE WHEN :progress_percentage >= 100 THEN NOW() ELSE completed_at END
        WHERE enrollment_id = :enrollment_id
    """), {
        "enrollment_id": enrollment_id,
        "completed_lessons": completed_lessons,
        "progress_percentage": progress_percentage
    })
    
    conn.commit()
    conn.close()
    
    return {
        "success": True,
        "completed_lessons": completed_lessons,
        "progress_percentage": progress_percentage
    }
