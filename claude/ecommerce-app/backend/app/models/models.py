from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text, Enum, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base
import enum

class RoleEnum(str, enum.Enum):
    customer = "customer"
    admin    = "admin"

class OrderStatusEnum(str, enum.Enum):
    pending    = "pending"
    processing = "processing"
    shipped    = "shipped"
    delivered  = "delivered"
    cancelled  = "cancelled"

class User(Base):
    __tablename__ = "users"
    id              = Column(Integer, primary_key=True, index=True)
    username        = Column(String(50), unique=True, nullable=False)
    email           = Column(String(100), unique=True, nullable=False)
    full_name       = Column(String(150), default="")
    role            = Column(Enum(RoleEnum), default=RoleEnum.customer)
    hashed_password = Column(String(200), nullable=False)
    created_at      = Column(DateTime, default=datetime.utcnow)
    orders          = relationship("Order", back_populates="user")
    cart_items      = relationship("CartItem", back_populates="user")

class Category(Base):
    __tablename__ = "categories"
    id       = Column(Integer, primary_key=True, index=True)
    name     = Column(String(100), unique=True, nullable=False)
    products = relationship("Product", back_populates="category")

class Product(Base):
    __tablename__ = "products"
    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String(200), nullable=False)
    description = Column(Text, default="")
    price       = Column(Float, nullable=False)
    stock       = Column(Integer, default=0)
    image_url   = Column(String(300), default="")
    is_active   = Column(Boolean, default=True)
    category_id = Column(Integer, ForeignKey("categories.id"), nullable=True)
    created_at  = Column(DateTime, default=datetime.utcnow)
    category    = relationship("Category", back_populates="products")
    order_items = relationship("OrderItem", back_populates="product")
    cart_items  = relationship("CartItem", back_populates="product")

class CartItem(Base):
    __tablename__ = "cart_items"
    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("users.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity   = Column(Integer, default=1)
    user       = relationship("User", back_populates="cart_items")
    product    = relationship("Product", back_populates="cart_items")

class Order(Base):
    __tablename__ = "orders"
    id         = Column(Integer, primary_key=True, index=True)
    user_id    = Column(Integer, ForeignKey("users.id"))
    status     = Column(Enum(OrderStatusEnum), default=OrderStatusEnum.pending)
    total      = Column(Float, default=0.0)
    address    = Column(String(300), default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    user       = relationship("User", back_populates="orders")
    items      = relationship("OrderItem", back_populates="order")

class OrderItem(Base):
    __tablename__ = "order_items"
    id         = Column(Integer, primary_key=True, index=True)
    order_id   = Column(Integer, ForeignKey("orders.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity   = Column(Integer, default=1)
    price      = Column(Float, default=0.0)
    order      = relationship("Order", back_populates="items")
    product    = relationship("Product", back_populates="order_items")
