"""
Authentication router for login and token management.
Includes Signup and Login functionality with database validation across multiple tables.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm, OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from datetime import timedelta
from pydantic import BaseModel, EmailStr

from app.database import get_db
from app.models.user import User, Admin
from app.auth import verify_password, get_password_hash, create_access_token
from app.config import settings


router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login")

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        user_id: int = payload.get("user_id")
        role: str = payload.get("role")
        
        if email is None or user_id is None:
            raise credentials_exception
            
        return {"user_id": user_id, "email": email, "role": role}
        
    except JWTError:
        raise credentials_exception

# Pydantic model for Signup
class UserSignup(BaseModel):
    name: str
    email: EmailStr
    password: str

@router.post("/login")
async def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """
    OAuth2 compatible token login.
    Checks Admin table first, then User table.
    """
    email = form_data.username
    password = form_data.password

    # 1. Check in Admin table
    admin = db.query(Admin).filter(Admin.email == email).first()
    if admin:
        if verify_password(password, admin.password_hash):
            if not admin.is_active:
                raise HTTPException(status_code=403, detail="Account is inactive")
            
            token_data = {"sub": admin.email, "user_id": admin.admin_id, "role": "admin"}
            access_token = create_access_token(data=token_data)
            return {
                "access_token": access_token,
                "token_type": "bearer",
                "user": {
                    "id": admin.admin_id,
                    "email": admin.email,
                    "name": admin.full_name,
                    "role": "admin"
                }
            }

    # 2. Check in Public User table
    user = db.query(User).filter(User.email == email).first()
    if user:
        if verify_password(password, user.password_hash):
            if user.is_blocked:
                raise HTTPException(status_code=403, detail="Account is blocked")
            
            token_data = {"sub": user.email, "user_id": user.user_id, "role": "user"}
            access_token = create_access_token(data=token_data)
            return {
                "access_token": access_token,
                "token_type": "bearer",
                "user": {
                    "id": user.user_id,
                    "email": user.email,
                    "name": user.full_name,
                    "role": "user"
                }
            }

    # If neither matches
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Incorrect email or password",
        headers={"WWW-Authenticate": "Bearer"},
    )

@router.post("/signup")
async def signup(
    user_data: UserSignup,
    db: Session = Depends(get_db)
):
    """
    Register a new public user.
    """
    # Check if email exists in any table
    if db.query(Admin).filter(Admin.email == user_data.email).first() or \
       db.query(User).filter(User.email == user_data.email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user in public users table
    hashed_password = get_password_hash(user_data.password)
    new_user = User(
        full_name=user_data.name,
        email=user_data.email,
        password_hash=hashed_password,
        is_verified=False
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {
        "message": "Signup successful",
        "user": {
            "id": new_user.user_id,
            "email": new_user.email,
            "name": new_user.full_name,
            "role": "user"
        }
    }

@router.get("/me")
async def get_current_user_info():
    return {"message": "User info endpoint - Implementation via token dependency required"}
