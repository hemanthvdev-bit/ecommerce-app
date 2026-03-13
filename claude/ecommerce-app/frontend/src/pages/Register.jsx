import { useState } from 'react';
import { register } from '../api/shopApi';

export default function Register({ onSwitch }) {
  const [form, setForm] = useState({ username: '', email: '', password: '', full_name: '' });
  const [msg, setMsg]   = useState({ error: '', success: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(form);
      setMsg({ success: 'Account created! Redirecting...', error: '' });
      setTimeout(onSwitch, 1500);
    } catch { setMsg({ error: 'Registration failed. Try a different username/email.', success: '' }); }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="logo">🛒</div>
        <h1>ShopFast</h1>
        <p className="subtitle">Create your account</p>
        {msg.error   && <div className="error">{msg.error}</div>}
        {msg.success && <div className="success">{msg.success}</div>}
        <form onSubmit={handleSubmit}>
          <input placeholder="Full Name" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
          <input placeholder="Username *" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} required />
          <input type="email" placeholder="Email *" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
          <input type="password" placeholder="Password *" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          <button type="submit">Create Account</button>
        </form>
        <p>Have an account? <span className="link" onClick={onSwitch}>Login</span></p>
      </div>
    </div>
  );
}
