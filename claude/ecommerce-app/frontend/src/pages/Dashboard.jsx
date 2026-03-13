import { useState, useEffect } from 'react';
import { getProducts, createProduct, deleteProduct, getCart, addToCart, removeFromCart, checkout, getOrders, cancelOrder, getOrderStats, getCategories, createCategory } from '../api/shopApi';

export default function Dashboard({ token, onLogout }) {
  const [tab, setTab]           = useState('shop');
  const [products, setProducts] = useState([]);
  const [cart, setCart]         = useState([]);
  const [orders, setOrders]     = useState([]);
  const [stats, setStats]       = useState({});
  const [categories, setCategories] = useState([]);
  const [search, setSearch]     = useState('');
  const [prodForm, setProdForm] = useState({ name: '', price: '', stock: '', description: '', image_url: '' });
  const [catForm, setCatForm]   = useState({ name: '' });
  const [address, setAddress]   = useState('');
  const [msg, setMsg]           = useState('');

  const load = async () => {
    const [p, c, o, s, cats] = await Promise.all([
      getProducts(token, search), getCart(token), getOrders(token), getOrderStats(token), getCategories()
    ]);
    setProducts(Array.isArray(p) ? p : []);
    setCart(Array.isArray(c) ? c : []);
    setOrders(Array.isArray(o) ? o : []);
    setStats(s || {});
    setCategories(Array.isArray(cats) ? cats : []);
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { getProducts(token, search).then(p => setProducts(Array.isArray(p) ? p : [])); }, [search]);

  const handleAddProduct = async (e) => {
    e.preventDefault();
    await createProduct(token, { ...prodForm, price: parseFloat(prodForm.price), stock: parseInt(prodForm.stock) });
    setProdForm({ name: '', price: '', stock: '', description: '', image_url: '' });
    load(); setMsg('Product added!'); setTimeout(() => setMsg(''), 2000);
  };

  const handleAddToCart = async (productId) => {
    await addToCart(token, { product_id: productId, quantity: 1 });
    load(); setMsg('Added to cart!'); setTimeout(() => setMsg(''), 2000);
  };

  const handleCheckout = async () => {
    if (!address) return setMsg('Please enter a delivery address');
    const order = await checkout(token, { address });
    if (order.id) { load(); setTab('orders'); setMsg('Order placed successfully!'); setTimeout(() => setMsg(''), 3000); }
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);

  return (
    <div className="dashboard">
      <header className="dash-header">
        <h1>🛒 ShopFast</h1>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <span className="badge active" style={{ cursor: 'pointer' }} onClick={() => setTab('cart')}>
            Cart ({cart.length})
          </span>
          <button className="logout-btn" onClick={onLogout}>Logout</button>
        </div>
      </header>

      {msg && <div className="success" style={{ marginBottom: '1rem' }}>{msg}</div>}

      {/* Stats */}
      <div className="stats-row">
        <div className="stat-card"><div className="stat-num">{products.length}</div><div className="stat-label">Products</div></div>
        <div className="stat-card"><div className="stat-num">{stats.total_orders ?? 0}</div><div className="stat-label">Orders</div></div>
        <div className="stat-card"><div className="stat-num">${stats.total_spent ?? '0.00'}</div><div className="stat-label">Total Spent</div></div>
        <div className="stat-card"><div className="stat-num">{stats.pending ?? 0}</div><div className="stat-label">Pending</div></div>
      </div>

      {/* Tabs */}
      <div className="tab-row">
        {['shop', 'cart', 'orders', 'manage'].map(t => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t === 'shop' ? '🛍️ Shop' : t === 'cart' ? `🛒 Cart (${cart.length})` : t === 'orders' ? '📦 Orders' : '⚙️ Manage'}
          </button>
        ))}
      </div>

      {/* SHOP TAB */}
      {tab === 'shop' && (
        <>
          <div className="form-section">
            <input placeholder="🔍 Search products..." value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', padding: '0.75rem 1rem', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0', fontSize: '1rem' }} />
          </div>
          <div className="task-list">
            {products.length === 0 && <p className="empty">No products found. Add some in Manage tab!</p>}
            {products.map(p => (
              <div key={p.id} className="task-card">
                <div className="task-top">
                  <span className="task-title">{p.name}</span>
                  <span className="stat-num" style={{ fontSize: '1.2rem', color: '#22c55e' }}>${p.price.toFixed(2)}</span>
                </div>
                {p.description && <p className="task-desc">{p.description}</p>}
                <div className="task-bottom">
                  <span className="badge active">Stock: {p.stock}</span>
                  {p.category && <span className="badge pending">{p.category.name}</span>}
                  <button onClick={() => handleAddToCart(p.id)}
                    style={{ marginLeft: 'auto', padding: '0.4rem 1rem', background: '#6366f1', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 }}>
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* CART TAB */}
      {tab === 'cart' && (
        <>
          <div className="task-list">
            {cart.length === 0 && <p className="empty">Your cart is empty.</p>}
            {cart.map(item => (
              <div key={item.id} className="task-card">
                <div className="task-top">
                  <span className="task-title">{item.product?.name}</span>
                  <span className="stat-num" style={{ fontSize: '1.1rem', color: '#22c55e' }}>
                    ${((item.product?.price || 0) * item.quantity).toFixed(2)}
                  </span>
                </div>
                <div className="task-bottom">
                  <span className="badge active">Qty: {item.quantity}</span>
                  <span className="task-date">${item.product?.price?.toFixed(2)} each</span>
                  <button className="del" style={{ marginLeft: 'auto', padding: '0.3rem 0.75rem', border: 'none', borderRadius: '6px', background: '#450a0a', color: '#fca5a5', cursor: 'pointer' }}
                    onClick={() => removeFromCart(token, item.id).then(load)}>Remove</button>
                </div>
              </div>
            ))}
          </div>
          {cart.length > 0 && (
            <div className="form-section" style={{ marginTop: '1rem' }}>
              <h2>Checkout — Total: ${cartTotal.toFixed(2)}</h2>
              <div className="task-form" style={{ marginTop: '1rem' }}>
                <input placeholder="Delivery address *" value={address} onChange={e => setAddress(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 1rem', background: '#0f172a', border: '1px solid #334155', borderRadius: '8px', color: '#e2e8f0', marginBottom: '0.75rem' }} />
                <button onClick={handleCheckout}
                  style={{ padding: '0.8rem 2rem', background: '#22c55e', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 700, fontSize: '1rem' }}>
                  Place Order 🎉
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ORDERS TAB */}
      {tab === 'orders' && (
        <div className="task-list">
          {orders.length === 0 && <p className="empty">No orders yet.</p>}
          {orders.map(order => (
            <div key={order.id} className="task-card">
              <div className="task-top">
                <span className="task-title">Order #{order.id}</span>
                <span className={`badge ${order.status}`}>{order.status}</span>
              </div>
              <p className="task-desc">📍 {order.address || 'No address'}</p>
              <div className="task-bottom">
                <span className="stat-num" style={{ fontSize: '1rem', color: '#22c55e' }}>${order.total.toFixed(2)}</span>
                <span className="task-date">{new Date(order.created_at).toLocaleDateString()}</span>
                <span className="badge active">{order.items?.length || 0} items</span>
                {['pending', 'processing'].includes(order.status) && (
                  <button className="del" style={{ padding: '0.3rem 0.75rem', border: 'none', borderRadius: '6px', background: '#450a0a', color: '#fca5a5', cursor: 'pointer' }}
                    onClick={() => cancelOrder(token, order.id).then(load)}>Cancel</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MANAGE TAB */}
      {tab === 'manage' && (
        <>
          <div className="form-section">
            <h2>Add Product</h2>
            <form onSubmit={handleAddProduct} className="task-form">
              <div className="form-row">
                <input placeholder="Product name *" value={prodForm.name} onChange={e => setProdForm({ ...prodForm, name: e.target.value })} required />
                <input type="number" placeholder="Price *" value={prodForm.price} onChange={e => setProdForm({ ...prodForm, price: e.target.value })} required step="0.01" />
                <input type="number" placeholder="Stock" value={prodForm.stock} onChange={e => setProdForm({ ...prodForm, stock: e.target.value })} />
              </div>
              <input placeholder="Description" value={prodForm.description} onChange={e => setProdForm({ ...prodForm, description: e.target.value })} />
              <input placeholder="Image URL (optional)" value={prodForm.image_url} onChange={e => setProdForm({ ...prodForm, image_url: e.target.value })} />
              <div className="form-row">
                <button type="submit">Add Product</button>
              </div>
            </form>
          </div>
          <div className="form-section">
            <h2>Add Category</h2>
            <form onSubmit={async (e) => { e.preventDefault(); await createCategory(token, catForm); setCatForm({ name: '' }); load(); }} className="task-form">
              <div className="form-row">
                <input placeholder="Category name *" value={catForm.name} onChange={e => setCatForm({ name: e.target.value })} required />
                <button type="submit">Add Category</button>
              </div>
            </form>
          </div>
          <div className="task-list">
            {products.map(p => (
              <div key={p.id} className="task-card">
                <div className="task-top">
                  <span className="task-title">{p.name}</span>
                  <span className="stat-num" style={{ fontSize: '1rem', color: '#22c55e' }}>${p.price.toFixed(2)}</span>
                </div>
                <div className="task-bottom">
                  <span className="badge active">Stock: {p.stock}</span>
                  <button className="del" style={{ marginLeft: 'auto', padding: '0.3rem 0.75rem', border: 'none', borderRadius: '6px', background: '#450a0a', color: '#fca5a5', cursor: 'pointer' }}
                    onClick={() => deleteProduct(token, p.id).then(load)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
