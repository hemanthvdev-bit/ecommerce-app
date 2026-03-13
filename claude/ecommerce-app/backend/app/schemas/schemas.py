from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional, List
from app.models.models import RoleEnum, OrderStatusEnum

# Auth
class Token(BaseModel):
    access_token: str
    token_type: str

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    full_name: Optional[str] = ""

class UserOut(BaseModel):
    id: int
    username: str
    email: str
    full_name: str
    role: RoleEnum
    created_at: datetime
    class Config:
        from_attributes = True

# Category
class CategoryCreate(BaseModel):
    name: str

class CategoryOut(BaseModel):
    id: int
    name: str
    class Config:
        from_attributes = True

# Product
class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    price: float
    stock: Optional[int] = 0
    image_url: Optional[str] = ""
    category_id: Optional[int] = None

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    stock: Optional[int] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None
    category_id: Optional[int] = None

class ProductOut(BaseModel):
    id: int
    name: str
    description: str
    price: float
    stock: int
    image_url: str
    is_active: bool
    category_id: Optional[int]
    created_at: datetime
    category: Optional[CategoryOut]
    class Config:
        from_attributes = True

# Cart
class CartItemCreate(BaseModel):
    product_id: int
    quantity: Optional[int] = 1

class CartItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    product: Optional[ProductOut]
    class Config:
        from_attributes = True

# Order
class OrderCreate(BaseModel):
    address: Optional[str] = ""

class OrderItemOut(BaseModel):
    id: int
    product_id: int
    quantity: int
    price: float
    product: Optional[ProductOut]
    class Config:
        from_attributes = True

class OrderOut(BaseModel):
    id: int
    user_id: int
    status: OrderStatusEnum
    total: float
    address: str
    created_at: datetime
    items: List[OrderItemOut] = []
    class Config:
        from_attributes = True
