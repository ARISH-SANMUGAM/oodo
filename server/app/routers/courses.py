from fastapi import APIRouter, HTTPException, Depends, Query
from sqlalchemy import text
from typing import Optional, List
from pydantic import BaseModel
from ..database import get_db_connection

router = APIRouter(prefix="/api/v1/courses", tags=["courses"])

class CourseModule(BaseModel):
    module_id: int
    title: str
    description: Optional[str]
    order_index: int
    duration_minutes: int
    lessons: List[dict] = []

class CourseDetail(BaseModel):
    product_id: int
    name: str
    description: str
    long_description: Optional[str]
    category: str
    level: str
    instructor_name: Optional[str]
    instructor_bio: Optional[str]
    instructor_avatar: Optional[str]
    duration_hours: float
    student_count: int
    rating: float
    review_count: int
    thumbnail_url: Optional[str]
    preview_video_url: Optional[str]
    base_price: float
    mrp: Optional[float]
    discount_amount: float
    tax_amount: float
    total_amount: float
    is_featured: bool
    modules: List[CourseModule] = []

@router.get("/search")
async def search_courses(
    query: str = Query("", description="Search query"),
    category: Optional[str] = Query(None, description="Filter by category"),
    level: Optional[str] = Query(None, description="Filter by level"),
    sort_by: str = Query("newest", description="Sort by: newest, popular, price_low, price_high, rating"),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0)
):
    """Search and filter courses with sorting"""
    conn = get_db_connection()
    
    # Build dynamic query
    where_clauses = ["is_active = TRUE"]
    params = {}
    
    if query:
        where_clauses.append("(name ILIKE :query OR description ILIKE :query)")
        params["query"] = f"%{query}%"
    
    if category:
        where_clauses.append("category = :category")
        params["category"] = category
    
    if level:
        where_clauses.append("level = :level")
        params["level"] = level
    
    where_sql = " AND ".join(where_clauses)
    
    # Sorting
    sort_map = {
        "newest": "created_at DESC",
        "popular": "student_count DESC",
        "price_low": "base_price ASC",
        "price_high": "base_price DESC",
        "rating": "rating DESC"
    }
    order_by = sort_map.get(sort_by, "created_at DESC")
    
    query_sql = f"""
        SELECT 
            product_id, name, description, category, level,
            instructor_name, instructor_bio, instructor_avatar,
            duration_hours, student_count, rating, review_count,
            thumbnail_url, preview_video_url,
            base_price, mrp, discount_amount, tax_amount, total_amount,
            is_featured, created_at
        FROM products
        WHERE {where_sql}
        ORDER BY {order_by}
        LIMIT :limit OFFSET :offset
    """
    
    params["limit"] = limit
    params["offset"] = offset
    
    result = conn.execute(text(query_sql), params)
    courses = [dict(row._mapping) for row in result]
    
    # Get total count
    count_sql = f"SELECT COUNT(*) as total FROM products WHERE {where_sql}"
    count_result = conn.execute(text(count_sql), {k: v for k, v in params.items() if k not in ['limit', 'offset']})
    total = count_result.fetchone()[0]
    
    conn.close()
    
    return {
        "products": courses,
        "total": total,
        "limit": limit,
        "offset": offset
    }

@router.get("/categories")
async def get_categories():
    """Get all unique categories"""
    conn = get_db_connection()
    result = conn.execute(text("""
        SELECT DISTINCT category, COUNT(*) as count
        FROM products
        WHERE is_active = TRUE
        GROUP BY category
        ORDER BY category
    """))
    categories = [{"name": row[0], "count": row[1]} for row in result]
    conn.close()
    return {"categories": categories}

@router.get("/{course_id}")
async def get_course_detail(course_id: int):
    """Get detailed course information including modules and lessons"""
    conn = get_db_connection()
    
    # Get course details
    course_result = conn.execute(text("""
        SELECT 
            product_id, name, description, long_description, category, level,
            instructor_name, instructor_bio, instructor_avatar,
            duration_hours, student_count, rating, review_count,
            thumbnail_url, preview_video_url,
            base_price, mrp, discount_amount, tax_amount, total_amount,
            is_featured, created_at
        FROM products
        WHERE product_id = :course_id AND is_active = TRUE
    """), {"course_id": course_id})
    
    course = course_result.fetchone()
    if not course:
        conn.close()
        raise HTTPException(status_code=404, detail="Course not found")
    
    course_data = dict(course._mapping)
    
    # Get modules
    modules_result = conn.execute(text("""
        SELECT module_id, title, description, order_index, duration_minutes
        FROM course_modules
        WHERE product_id = :course_id
        ORDER BY order_index
    """), {"course_id": course_id})
    
    modules = []
    for module in modules_result:
        module_data = dict(module._mapping)
        
        # Get lessons for this module
        lessons_result = conn.execute(text("""
            SELECT lesson_id, title, description, video_url, duration_minutes, order_index, is_preview
            FROM course_lessons
            WHERE module_id = :module_id
            ORDER BY order_index
        """), {"module_id": module_data["module_id"]})
        
        module_data["lessons"] = [dict(lesson._mapping) for lesson in lessons_result]
        modules.append(module_data)
    
    course_data["modules"] = modules
    
    conn.close()
    return course_data

@router.get("/featured/list")
async def get_featured_courses(limit: int = Query(6, ge=1, le=20)):
    """Get featured courses"""
    conn = get_db_connection()
    result = conn.execute(text("""
        SELECT 
            product_id, name, description, category, level,
            instructor_name, duration_hours, student_count, rating,
            thumbnail_url, base_price, mrp, discount_amount, total_amount
        FROM products
        WHERE is_active = TRUE AND is_featured = TRUE
        ORDER BY rating DESC, student_count DESC
        LIMIT :limit
    """), {"limit": limit})
    
    courses = [dict(row._mapping) for row in result]
    conn.close()
    return {"courses": courses}
