from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.main import app
from app.database import Base, get_db

engine = create_engine("sqlite:///./test_ecommerce.db", connect_args={"check_same_thread": False})
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def override_get_db():
    db = TestingSessionLocal()
    try: yield db
    finally: db.close()

app.dependency_overrides[get_db] = override_get_db
Base.metadata.create_all(bind=engine)
client = TestClient(app)

def get_token():
    client.post("/api/auth/register", json={"username": "shopper1", "email": "shop@test.com", "password": "pass123"})
    r = client.post("/api/auth/login", data={"username": "shopper1", "password": "pass123"})
    return r.json()["access_token"]

def test_register():
    r = client.post("/api/auth/register", json={"username": "user2", "email": "user2@test.com", "password": "pass123"})
    assert r.status_code == 201

def test_login():
    client.post("/api/auth/register", json={"username": "loginuser", "email": "login@test.com", "password": "pass123"})
    r = client.post("/api/auth/login", data={"username": "loginuser", "password": "pass123"})
    assert r.status_code == 200
    assert "access_token" in r.json()

def test_create_product():
    token = get_token()
    r = client.post("/api/products/", json={"name": "Laptop", "price": 999.99, "stock": 10, "description": "A fast laptop"},
                    headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 201
    assert r.json()["name"] == "Laptop"

def test_get_products():
    r = client.get("/api/products/")
    assert r.status_code == 200
    assert isinstance(r.json(), list)

def test_add_to_cart():
    token = get_token()
    prod = client.post("/api/products/", json={"name": "Phone", "price": 599.99, "stock": 5},
                       headers={"Authorization": f"Bearer {token}"})
    prod_id = prod.json()["id"]
    r = client.post("/api/cart/", json={"product_id": prod_id, "quantity": 2},
                    headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 201
    assert r.json()["quantity"] == 2

def test_checkout():
    token = get_token()
    prod = client.post("/api/products/", json={"name": "Tablet", "price": 299.99, "stock": 3},
                       headers={"Authorization": f"Bearer {token}"})
    client.post("/api/cart/", json={"product_id": prod.json()["id"], "quantity": 1},
                headers={"Authorization": f"Bearer {token}"})
    r = client.post("/api/orders/checkout", json={"address": "123 Main St"},
                    headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 201
    assert r.json()["total"] > 0

def test_order_stats():
    token = get_token()
    r = client.get("/api/orders/stats/summary", headers={"Authorization": f"Bearer {token}"})
    assert r.status_code == 200
    assert "total_orders" in r.json()
