from sqlalchemy import Column, Integer, String, Numeric, Enum as SQLEnum, ForeignKey, DateTime, Computed, DECIMAL, BigInteger
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum

class ProductType(str, enum.Enum):
    SERVICE = "service"
    GOODS = "goods"

class Product(Base):
    __tablename__ = "products"
    
    product_id = Column(BigInteger, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    category = Column(String(100), nullable=False)
    duration_hours = Column(DECIMAL(5, 2), nullable=False)
    original_price = Column(Numeric(10, 2), nullable=False)
    unit_price = Column(Numeric(10, 2), nullable=False)
    
    # Generated columns
    discount = Column(Numeric(10, 2), Computed("original_price - unit_price", persisted=True))
    tax = Column(Numeric(10, 2), Computed("unit_price * 0.18", persisted=True))
    total_amount = Column(Numeric(10, 2), Computed("unit_price + (unit_price * 0.18)", persisted=True))
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Product(id={self.product_id}, name={self.name}, category={self.category})>"


class Variant(Base):
    __tablename__ = "variants"
    
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(BigInteger, ForeignKey("products.product_id"), nullable=False)
    attribute = Column(String, nullable=False)  # e.g., "Brand", "Color"
    value = Column(String, nullable=False)  # e.g., "Odoo", "Red"
    extra_price = Column(Numeric(10, 2), default=0)
    
    # Relationships
    product = relationship("Product", back_populates="variants")
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Variant(id={self.id}, attribute={self.attribute}, value={self.value})>"

# Add back_populates to Product
Product.variants = relationship("Variant", back_populates="product", cascade="all, delete-orphan")
