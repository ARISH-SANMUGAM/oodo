from sqlalchemy import Column, Integer, String, Numeric, ForeignKey, Date, DateTime, Enum as SQLEnum, Boolean
from sqlalchemy.sql import func
from app.database import Base
import enum

class DiscountType(str, enum.Enum):
    FIXED = "fixed"
    PERCENTAGE = "percentage"

class Discount(Base):
    __tablename__ = "discounts"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    code = Column(String, unique=True, nullable=True, index=True)
    
    # Discount value
    type = Column(SQLEnum(DiscountType), nullable=False)
    value = Column(Numeric(10, 2), nullable=False)  # Fixed amount or percentage
    
    # Conditions
    min_purchase = Column(Numeric(10, 2), default=0)
    min_quantity = Column(Integer, default=1)
    
    # Validity
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    
    # Usage limits
    limit_usage = Column(Integer, nullable=True)  # NULL = unlimited
    usage_count = Column(Integer, default=0)
    
    # Status
    is_active = Column(Boolean, default=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Discount(id={self.id}, name={self.name}, type={self.type}, value={self.value})>"


class TaxType(str, enum.Enum):
    PERCENTAGE = "percentage"
    FIXED = "fixed"

class Tax(Base):
    __tablename__ = "taxes"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    description = Column(String, nullable=True)
    
    type = Column(SQLEnum(TaxType), default=TaxType.PERCENTAGE, nullable=False)
    value = Column(Numeric(10, 2), nullable=False)  # Percentage or fixed amount
    
    is_active = Column(Boolean, default=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Tax(id={self.id}, name={self.name}, type={self.type}, value={self.value})>"
