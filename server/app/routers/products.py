from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app.services.product_service import ProductService
from pydantic import BaseModel

router = APIRouter()

class ProductResponse(BaseModel):
    product_id: int
    name: str
    category: str
    duration_hours: float
    original_price: float
    unit_price: float
    discount: float
    tax: float
    total_amount: float
    
class ProductCreateRequest(BaseModel):
    name: str
    list_price: float
    type: str = 'service'

@router.post("/", response_model=dict)
def create_product(product: ProductCreateRequest, db: Session = Depends(get_db)):
    new_id = ProductService.create_product(db, product.name, product.list_price, product.type)
    return {"status": "success", "product_id": new_id}

class ProductSearchResponse(BaseModel):
    products: List[ProductResponse]

@router.get("/search", response_model=ProductSearchResponse)
def search_products(query: Optional[str] = "", db: Session = Depends(get_db)):
    results = ProductService.search_products(db, query)
    return {"products": results}

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    result = ProductService.get_product_by_id(db, product_id)
    if not result:
        raise HTTPException(status_code=404, detail="Product not found")
    return result
