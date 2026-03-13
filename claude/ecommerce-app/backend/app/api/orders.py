from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.models import Order, OrderItem, CartItem, Product, User
from app.schemas.schemas import OrderCreate, OrderOut
from app.services.auth_service import get_current_user

router = APIRouter()

@router.get("/", response_model=List[OrderOut])
def get_orders(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Order).filter(Order.user_id == current_user.id).order_by(Order.created_at.desc()).all()

@router.post("/checkout", response_model=OrderOut, status_code=201)
def checkout(data: OrderCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    cart_items = db.query(CartItem).filter(CartItem.user_id == current_user.id).all()
    if not cart_items:
        raise HTTPException(400, "Cart is empty")
    total = sum(item.product.price * item.quantity for item in cart_items)
    order = Order(user_id=current_user.id, total=round(total, 2), address=data.address)
    db.add(order); db.commit(); db.refresh(order)
    for cart_item in cart_items:
        order_item = OrderItem(
            order_id=order.id, product_id=cart_item.product_id,
            quantity=cart_item.quantity, price=cart_item.product.price
        )
        db.add(order_item)
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    db.commit(); db.refresh(order)
    return order

@router.put("/{order_id}/cancel", response_model=OrderOut)
def cancel_order(order_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    order = db.query(Order).filter(Order.id == order_id, Order.user_id == current_user.id).first()
    if not order: raise HTTPException(404, "Order not found")
    if order.status not in ["pending", "processing"]:
        raise HTTPException(400, "Order cannot be cancelled")
    order.status = "cancelled"
    db.commit(); db.refresh(order)
    return order

@router.get("/stats/summary")
def order_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    orders = db.query(Order).filter(Order.user_id == current_user.id).all()
    return {
        "total_orders":  len(orders),
        "total_spent":   round(sum(o.total for o in orders), 2),
        "pending":       sum(1 for o in orders if o.status == "pending"),
        "delivered":     sum(1 for o in orders if o.status == "delivered"),
    }
