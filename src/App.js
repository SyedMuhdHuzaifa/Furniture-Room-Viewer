import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Link, NavLink, Route, Routes } from 'react-router-dom';
import { accountRequest } from './account';
import FurnitureCatalog from './FurnitureCatalog';
import CartPage from './CartPage';
import LoginSignup from './LoginSignup';
import { useCart } from './CartContext';
import './Store.css';

const RoomViewer = lazy(() => import('./FurnitureInRoomViewer'));

function Account({ user, onAuth, onLogout, loading }) {
  const [error, setError] = useState('');
  if (loading) return <p role="status">Checking your session…</p>;
  if (!user) return <LoginSignup onAuth={onAuth} />;
  return (
    <section className="store-account">
      <h1>Your account</h1>
      <p>Signed in as {user.name} ({user.email}).</p>
      {error && <p role="alert">{error}</p>}
      <button onClick={() => onLogout().catch(e => setError(e.message))}>Sign out</button>
    </section>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { cartItems } = useCart();
  useEffect(() => {
    let active = true;
    accountRequest('/session').then(session => {
      if (active) setUser(session.user);
    }).catch(() => {}).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  async function logout() {
    await accountRequest('/logout', { method: 'POST' });
    setUser(null);
  }

  return (
    <BrowserRouter>
      <div className="store">
        <header className="store-header">
          <Link to="/" className="store-brand">Furnituristic</Link>
          <nav aria-label="Main navigation">
            <NavLink to="/" end>Catalog</NavLink>
            <NavLink to="/cart">Saved items ({cartItems.length})</NavLink>
            <NavLink to="/account">{user ? 'Account' : 'Sign in'}</NavLink>
          </nav>
        </header>
        <main className="store-main">
          <Suspense fallback={<p role="status">Loading the room viewer…</p>}>
            <Routes>
              <Route path="/" element={<FurnitureCatalog />} />
              <Route path="/viewer" element={<RoomViewer />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/account" element={<Account user={user} onAuth={setUser} onLogout={logout} loading={loading} />} />
              <Route path="*" element={<section><h1>Page unavailable</h1><Link to="/">Browse the catalog</Link></section>} />
            </Routes>
          </Suspense>
        </main>
        <footer className="store-footer">Furnituristic · 3D furniture showroom</footer>
      </div>
    </BrowserRouter>
  );
}
