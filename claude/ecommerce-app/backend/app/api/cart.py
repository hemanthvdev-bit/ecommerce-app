from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.models import CartItem, Product, User
from app.schemas.schemas import CartItemCreate, CartItemOut
from app.services.auth_service import get_current_user

router = APIRouter()

@router.get("/", response_model=List[CartItemOut])
def get_cart(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(CartItem).filter(CartItem.user_id == current_user.id).all()

@router.post("/", response_model=CartItemOut, status_code=201)
def add_to_cart(data: CartItemCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    product = db.query(Product).filter(Product.id == data.product_id).first()
    if not product: raise HTTPException(404, "Product not found")
    existing = db.query(CartItem).filter(CartItem.user_id == current_user.id, CartItem.product_id == data.product_id).first()
    if existing:
        existing.quantity += data.quantity
        db.commit(); db.refresh(existing)
        return existing
    item = CartItem(user_id=current_user.id, product_id=data.product_id, quantity=data.quantity)
    db.add(item); db.commit(); db.refresh(item)
    return item

@router.put("/{item_id}", response_model=CartItemOut)
def update_cart_item(item_id: int, quantity: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.user_id == current_user.id).first()
    if not item: raise HTTPException(404, "Cart item not found")
    if quantity <= 0:
        db.delete(item); db.commit()
        return item
    item.quantity = quantity
    db.commit(); db.refresh(item)
    return item

@router.delete("/{item_id}", status_code=204)
def remove_from_cart(item_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    item = db.query(CartItem).filter(CartItem.id == item_id, CartItem.user_id == current_user.id).first()
    if not item: raise HTTPException(404, "Cart item not found")
    db.delete(item); db.commit()

@router.delete("/", status_code=204)
def clear_cart(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    db.query(CartItem).filter(CartItem.user_id == current_user.id).delete()
    db.commit()
