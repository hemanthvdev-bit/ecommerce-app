import { useState, useEffect } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

export default function App() {
  const [page, setPage]   = useState('login');
  const [token, setToken] = useState(localStorage.getItem('token') || '');

  useEffect(() => { setPage(token ? 'dashboard' : 'login'); }, [token]);

  const handleLogin  = (t) => { localStorage.setItem('token', t); setToken(t); };
  const handleLogout = ()  => { localStorage.removeItem('token'); setToken(''); };

  if (page === 'dashboard') return <Dashboard token={token} onLogout={handleLogout} />;
  if (page === 'register')  return <Register onSwitch={() => setPage('login')} />;
  return <Login onLogin={handleLogin} onSwitch={() => setPage('register')} />;
}
