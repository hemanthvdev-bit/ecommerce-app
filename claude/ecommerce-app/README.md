# ShopFast — Full Stack E-Commerce App

A full-stack E-Commerce application built with **FastAPI + React + SQLAlchemy + JWT Auth + Docker**.

Showcases skills from Hemanth's resume: FastAPI, SQLAlchemy ORM, JWT/OAuth2, PyTest, ReactJS, Docker.

---

## Project Structure

```
ecommerce-app/
├── backend/
│   ├── app/
│   │   ├── api/            # products, cart, orders, auth, users
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── services/       # JWT auth service
│   │   ├── config.py
│   │   ├── database.py
│   │   └── main.py
│   ├── tests/              # PyTest suite (7 tests)
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/            # shopApi.js
│   │   ├── pages/          # Login, Register, Dashboard
│   │   └── App.jsx
│   ├── index.html
│   └── package.json
├── docker-compose.yml
└── .gitignore
```

---

## Features

- **Auth** — JWT register/login (OAuth2 password flow)
- **Products** — CRUD, search by name, filter by category
- **Categories** — Create & list product categories
- **Cart** — Add, update quantity, remove, clear cart
- **Orders** — Checkout from cart, cancel orders, order history
- **Stats** — Total orders, total spent, pending count
- **Tests** — 7 PyTest tests with TestClient
- **Docker** — docker-compose ready

---

## API Endpoints

| Method | Endpoint                    | Auth | Description          |
|--------|-----------------------------|------|----------------------|
| POST   | /api/auth/register          | No   | Register user        |
| POST   | /api/auth/login             | No   | Login → JWT token    |
| GET    | /api/products/              | No   | List/search products |
| POST   | /api/products/              | Yes  | Create product       |
| GET    | /api/products/categories    | No   | List categories      |
| POST   | /api/products/categories    | Yes  | Create category      |
| GET    | /api/cart/                  | Yes  | Get cart             |
| POST   | /api/cart/                  | Yes  | Add to cart          |
| DELETE | /api/cart/{id}              | Yes  | Remove cart item     |
| POST   | /api/orders/checkout        | Yes  | Place order          |
| GET    | /api/orders/                | Yes  | Order history        |
| PUT    | /api/orders/{id}/cancel     | Yes  | Cancel order         |
| GET    | /api/orders/stats/summary   | Yes  | Order stats          |

---

## Run Locally

### Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```
API Docs: http://localhost:8000/api/docs

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:3000

---

## Run with Docker
```bash
docker-compose up --build
```

---

## Run Tests
```bash
cd backend
pytest tests/ -v
```

---

## Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: ShopFast E-Commerce FastAPI + React"
git remote add origin https://YOUR_TOKEN@github.com/hemanthvdev-bit/ecommerce-app.git
git branch -M main
git push -u origin main
```
