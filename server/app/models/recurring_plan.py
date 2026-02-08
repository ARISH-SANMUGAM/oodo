from sqlalchemy import Column, Integer, String, Numeric, Boolean, Enum as SQLEnum, Date, DateTime
from sqlalchemy.sql import func
from app.database import Base
import enum

class BillingPeriod(str, enum.Enum):
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    YEARLY = "yearly"

class RecurringPlan(Base):
    __tablename__ = "recurring_plans"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    price = Column(Numeric(10, 2), nullable=False)
    billing_period = Column(SQLEnum(BillingPeriod), nullable=False)
    min_quantity = Column(Integer, default=1)
    
    # Plan options
    auto_close = Column(Boolean, default=False)
    closable = Column(Boolean, default=True)
    pausable = Column(Boolean, default=False)
    renewable = Column(Boolean, default=True)
    
    # Date range
    start_date = Column(Date, nullable=True)
    end_date = Column(Date, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<RecurringPlan(id={self.id}, name={self.name}, period={self.billing_period})>"
