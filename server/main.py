from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings

app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "ERP Subscription System API", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# Import and include routers
from app.routers import auth
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["auth"])

from app.routers import products
app.include_router(products.router, prefix=f"{settings.API_V1_STR}/products", tags=["products"])

# FavLearn E-Learning Platform Routers
from app.routers import courses
app.include_router(courses.router, tags=["courses"])

from app.routers import cart
app.include_router(cart.router, tags=["cart"])

from app.routers import orders
app.include_router(orders.router, tags=["orders"])

from app.routers import enrollments
app.include_router(enrollments.router, tags=["enrollments"])

from app.routers import invoices
app.include_router(invoices.router, tags=["invoices"])

from app.routers import profile
app.include_router(profile.router, tags=["profile"])
