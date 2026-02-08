from sqlalchemy import Column, Integer, String, Numeric, ForeignKey, Date, DateTime, Enum as SQLEnum, Text, BigInteger
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.database import Base
import enum

class SubscriptionStatus(str, enum.Enum):
    DRAFT = "draft"
    QUOTATION = "quotation"
    CONFIRMED = "confirmed"
    ACTIVE = "active"
    CLOSED = "closed"

class Subscription(Base):
    __tablename__ = "subscriptions"
    
    id = Column(Integer, primary_key=True, index=True)
    subscription_number = Column(String, unique=True, nullable=False, index=True)
    customer_id = Column(BigInteger, ForeignKey("users.user_id"), nullable=False)
    plan_id = Column(Integer, ForeignKey("recurring_plans.id"), nullable=False)
    
    # Dates and terms
    start_date = Column(Date, nullable=False)
    expiration_date = Column(Date, nullable=True)
    payment_terms = Column(String, nullable=True)
    
    # Status
    status = Column(SQLEnum(SubscriptionStatus), default=SubscriptionStatus.DRAFT, nullable=False)
    
    # Relationships
    lines = relationship("SubscriptionLine", back_populates="subscription", cascade="all, delete-orphan")
    invoices = relationship("Invoice", back_populates="subscription")
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Subscription(id={self.id}, number={self.subscription_number}, status={self.status})>"


class SubscriptionLine(Base):
    __tablename__ = "subscription_lines"
    
    id = Column(Integer, primary_key=True, index=True)
    subscription_id = Column(Integer, ForeignKey("subscriptions.id"), nullable=False)
    product_id = Column(BigInteger, ForeignKey("products.product_id"), nullable=False)
    
    quantity = Column(Integer, default=1, nullable=False)
    unit_price = Column(Numeric(10, 2), nullable=False)
    taxes = Column(Numeric(10, 2), default=0)
    discount = Column(Numeric(10, 2), default=0)
    amount = Column(Numeric(10, 2), nullable=False)  # Calculated field
    
    # Relationships
    subscription = relationship("Subscription", back_populates="lines")
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<SubscriptionLine(id={self.id}, subscription_id={self.subscription_id}, amount={self.amount})>"
