from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.sql import func
from app.database import Base

class QuotationTemplate(Base):
    __tablename__ = "quotation_templates"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False, index=True)
    validity_days = Column(Integer, default=30)
    recurring_plan_id = Column(Integer, ForeignKey("recurring_plans.id"), nullable=True)
    
    # Could store template product lines as JSON or in separate table
    # For now keeping it simple
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<QuotationTemplate(id={self.id}, name={self.name})>"
