from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import auth, users, products, cart, orders
from app.database import engine, Base

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ShopFast E-Commerce API",
    description="Full Stack E-Commerce — FastAPI + React + SQLAlchemy + JWT",
    version="1.0.0",
    docs_url="/api/docs",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router,     prefix="/api/auth",     tags=["Auth"])
app.include_router(users.router,    prefix="/api/users",    tags=["Users"])
app.include_router(products.router, prefix="/api/products", tags=["Products"])
app.include_router(cart.router,     prefix="/api/cart",     tags=["Cart"])
app.include_router(orders.router,   prefix="/api/orders",   tags=["Orders"])

@app.get("/")
def root():
    return {"message": "ShopFast API running 🛒", "docs": "/api/docs"}
