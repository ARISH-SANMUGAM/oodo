from sqlalchemy import Column, Integer, String, DateTime, Boolean, ForeignKey, Text, BigInteger, Identity
from sqlalchemy.sql import func
from app.database import Base
from sqlalchemy.orm import relationship

class Admin(Base):
    __tablename__ = "admins"
    
    admin_id = Column(BigInteger, Identity(always=True), primary_key=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(160), nullable=False, unique=True)
    password_hash = Column(Text, nullable=False)
    role = Column(String(30), nullable=False, server_default="'ADMIN'")  # ADMIN / SUPER_ADMIN
    is_active = Column(Boolean, nullable=False, server_default="true")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    def __repr__(self):
        return f"<Admin(id={self.admin_id}, email={self.email}, role={self.role})>"


class InternalUser(Base):
    __tablename__ = "internal_users"
    
    internal_user_id = Column(BigInteger, Identity(always=True), primary_key=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(160), nullable=False, unique=True)
    password_hash = Column(Text, nullable=False)
    department = Column(String(80), nullable=False)
    designation = Column(String(80), nullable=False)
    created_by_admin_id = Column(BigInteger, ForeignKey("admins.admin_id", ondelete="RESTRICT"), nullable=False)
    is_active = Column(Boolean, nullable=False, server_default="true")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    # Relationship
    creator = relationship("Admin")

    def __repr__(self):
        return f"<InternalUser(id={self.internal_user_id}, email={self.email}, department={self.department})>"


class User(Base):
    __tablename__ = "users"
    
    user_id = Column(BigInteger, Identity(always=True), primary_key=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(160), nullable=False, unique=True)
    phone = Column(String(20), nullable=True)
    password_hash = Column(Text, nullable=False)
    is_verified = Column(Boolean, nullable=False, server_default="false")
    is_blocked = Column(Boolean, nullable=False, server_default="false")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    def __repr__(self):
        return f"<User(id={self.user_id}, email={self.email})>"
