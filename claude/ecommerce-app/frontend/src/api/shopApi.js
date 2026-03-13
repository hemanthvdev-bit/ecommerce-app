const BASE = 'http://localhost:8000/api';
const h = (token) => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${token}` });

// Auth
export const login    = async (u, p) => { const f = new URLSearchParams(); f.append('username', u); f.append('password', p); const r = await fetch(`${BASE}/auth/login`, { method: 'POST', body: f }); if (!r.ok) throw new Error(); return r.json(); };
export const register = async (d)    => { const r = await fetch(`${BASE}/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw new Error('Registration failed'); return r.json(); };
export const getMe    = (t)          => fetch(`${BASE}/users/me`, { headers: h(t) }).then(r => r.json());

// Products
export const getProducts      = (t, search='', cat='') => fetch(`${BASE}/products/?search=${search}&category_id=${cat}`, { headers: h(t) }).then(r => r.json());
export const createProduct    = (t, d)                  => fetch(`${BASE}/products/`,     { method: 'POST',   headers: h(t), body: JSON.stringify(d) }).then(r => r.json());
export const deleteProduct    = (t, id)                 => fetch(`${BASE}/products/${id}`,{ method: 'DELETE', headers: h(t) });
export const getCategories    = ()                      => fetch(`${BASE}/products/categories`).then(r => r.json());
export const createCategory   = (t, d)                  => fetch(`${BASE}/products/categories`, { method: 'POST', headers: h(t), body: JSON.stringify(d) }).then(r => r.json());

// Cart
export const getCart          = (t)      => fetch(`${BASE}/cart/`,      { headers: h(t) }).then(r => r.json());
export const addToCart        = (t, d)   => fetch(`${BASE}/cart/`,      { method: 'POST',   headers: h(t), body: JSON.stringify(d) }).then(r => r.json());
export const removeFromCart   = (t, id)  => fetch(`${BASE}/cart/${id}`, { method: 'DELETE', headers: h(t) });
export const clearCart        = (t)      => fetch(`${BASE}/cart/`,      { method: 'DELETE', headers: h(t) });

// Orders
export const checkout         = (t, d)   => fetch(`${BASE}/orders/checkout`, { method: 'POST',   headers: h(t), body: JSON.stringify(d) }).then(r => r.json());
export const getOrders        = (t)      => fetch(`${BASE}/orders/`,          { headers: h(t) }).then(r => r.json());
export const cancelOrder      = (t, id)  => fetch(`${BASE}/orders/${id}/cancel`, { method: 'PUT', headers: h(t) }).then(r => r.json());
export const getOrderStats    = (t)      => fetch(`${BASE}/orders/stats/summary`, { headers: h(t) }).then(r => r.json());
