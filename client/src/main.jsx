import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, Check, Heart, Menu, Minus, Plus, Search, ShoppingBag, Sparkles, UserRound, X } from 'lucide-react';
import { products as catalogProducts } from '../../shared/products.js';
import './styles.css';
import './auth.css';

const fallbackProducts = [
  { _id: '1', name: 'The Siena Coat', category: 'Outerwear', price: 289, oldPrice: 360, image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85', tag: 'Bestseller' },
  { _id: '2', name: 'Luna Silk Dress', category: 'Dresses', price: 198, image: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85', tag: 'New in' },
  { _id: '3', name: 'Sculpted Leather Bag', category: 'Accessories', price: 160, image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85', tag: '' },
  { _id: '4', name: 'Haven Knit Set', category: 'Knitwear', price: 145, image: 'https://images.unsplash.com/photo-1618244972963-dbee1a7edc95?auto=format&fit=crop&w=900&q=85', tag: 'New in' },
  { _id: '5', name: 'Alba Wide-Leg Trouser', category: 'Trousers', price: 119, oldPrice: 150, image: 'https://images.unsplash.com/photo-1506629905607-d9e0c8b2edb0?auto=format&fit=crop&w=900&q=85', tag: 'Sale' },
  { _id: '6', name: 'Ribbed Essential Tee', category: 'Essentials', price: 48, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85', tag: '' }
];

const storefrontProducts = catalogProducts;

function ProductCard({ product, liked, onLike, onAdd }) {
  return <article className="product-card">
    <div className="product-image"><img src={product.image} alt={product.name}/>{product.tag && <span className="tag">{product.tag}</span>}<button className={`heart ${liked ? 'liked' : ''}`} onClick={() => onLike(product._id)} aria-label="Save item"><Heart size={18} fill={liked ? 'currentColor' : 'none'}/></button><button className="quick-add" onClick={() => onAdd(product)}>Quick add <Plus size={16}/></button></div>
    <div className="product-info"><div><p className="category">{product.category}</p><h3>{product.name}</h3></div><div className="price"><span>${product.price}</span>{product.oldPrice && <del>${product.oldPrice}</del>}</div></div>
  </article>;
}

function App() {
  const [products, setProducts] = useState(storefrontProducts);
  const [category, setCategory] = useState('All pieces');
  const [liked, setLiked] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('atelier_user')) || null; } catch { return null; } });
  const [authError, setAuthError] = useState('');
  const [toast, setToast] = useState('');
  useEffect(() => { fetch('/api/products').then(r => r.json()).then(data => data?.length && setProducts(data)).catch(() => {}); }, []);
  const categories = ['All pieces', 'New in', 'Dresses', 'Knitwear', 'Outerwear', 'Accessories'];
  const filtered = useMemo(() => products.filter(p => (category === 'All pieces' || category === 'New in' ? category === 'All pieces' || p.tag === 'New in' : p.category === category)).filter(p => p.name.toLowerCase().includes(search.toLowerCase())), [products, category, search]);
  const addToCart = (product) => { setCart(c => [...c, product]); setToast(`${product.name} added to bag`); setTimeout(() => setToast(''), 2200); };
  const submitAuth = async (event) => {
    event.preventDefault(); setAuthError('');
    try {
      const response = await fetch(`/api/auth/${authMode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(authForm) });
      const raw = await response.text();
      let data = {};
      try { data = raw ? JSON.parse(raw) : {}; } catch { throw new Error('Account service is unavailable. Please try again after the latest deployment finishes.'); }
      if (!response.ok) throw new Error(data.message || 'Something went wrong.');
      localStorage.setItem('atelier_token', data.token); localStorage.setItem('atelier_user', JSON.stringify(data.user)); setUser(data.user); setAuthOpen(false); setAuthForm({ name: '', email: '', password: '' }); setToast(authMode === 'login' ? 'Welcome back' : 'Your account is ready'); setTimeout(() => setToast(''), 2200);
    } catch (error) { setAuthError(error.message); }
  };
  const signOut = () => { localStorage.removeItem('atelier_token'); localStorage.removeItem('atelier_user'); setUser(null); setToast('You have been signed out'); setTimeout(() => setToast(''), 2200); };
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  return <div className="app">
    <div className="announcement"><Sparkles size={14}/> Complimentary shipping on orders over $150 <span>•</span> Easy 30-day returns</div>
    <header className="header"><button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)}><Menu size={22}/></button><a className="logo" href="#top">ATELIER<span>NO. 07</span></a><nav className={menuOpen ? 'open' : ''}>{categories.slice(0, 5).map(item => <button key={item} onClick={() => { setCategory(item); setMenuOpen(false); }}>{item}</button>)}<button onClick={() => setCategory('Sale')}>Sale</button></nav><div className="header-actions"><button onClick={() => setSearchOpen(!searchOpen)}><Search size={20}/></button><button className="account-button" onClick={() => setAuthOpen(true)} aria-label="Account"><UserRound size={19}/>{user && <span className="account-dot"/>}</button><button onClick={() => setCartOpen(true)} className="bag"><ShoppingBag size={20}/><b>{cart.length}</b></button></div></header>
    {searchOpen && <div className="search-bar"><Search size={18}/><input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search the collection..."/><button onClick={() => {setSearch(''); setSearchOpen(false)}}><X size={18}/></button></div>}
    <main id="top"><section className="hero"><div className="hero-copy"><p className="eyebrow">The autumn / winter edit</p><h1>Wear what<br/><em>moves</em> you.</h1><p className="hero-description">Thoughtful pieces for a life well lived. Designed in New York, made for everywhere.</p><button className="primary" onClick={() => document.getElementById('collection').scrollIntoView({behavior: 'smooth'})}>Explore the collection <ArrowRight size={17}/></button></div><div className="hero-art"><div className="hero-circle"></div><img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=90" alt="Woman wearing an autumn fashion look"/><span className="hero-note">01 <i></i> 04</span></div></section>
    <section className="manifesto"><p className="eyebrow">Our point of view</p><h2>Less, but better.</h2><p>We create considered clothing with a long life ahead. No noise, no excess—just beautiful things that earn their place in your wardrobe.</p><a href="#about">Read our story <ArrowRight size={16}/></a></section>
    <section className="collection" id="collection"><div className="section-heading"><div><p className="eyebrow">Curated for you</p><h2>Shop the edit</h2></div><div className="filters">{categories.map(item => <button className={category === item ? 'active' : ''} key={item} onClick={() => setCategory(item)}>{item}</button>)}</div></div><div className="product-grid">{filtered.map(product => <ProductCard key={product._id} product={product} liked={liked.includes(product._id)} onLike={id => setLiked(l => l.includes(id) ? l.filter(x => x !== id) : [...l, id])} onAdd={addToCart}/>)}</div>{filtered.length === 0 && <p className="empty">No pieces found. Try another search.</p>}</section>
    <section className="editorial"><div className="editorial-image"><img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1100&q=85" alt="Editorial fashion detail"/></div><div className="editorial-copy"><p className="eyebrow">The atelier journal / 01</p><h2>In praise of<br/><em>the everyday.</em></h2><p>Style doesn't have to shout to be remembered. Meet the pieces we reach for, season after season.</p><a href="#collection">Discover the journal <ArrowRight size={16}/></a></div></section>
    </main><footer><div className="footer-logo">ATELIER<span>NO. 07</span></div><p>Quiet confidence, thoughtfully made.</p><div className="footer-links"><a href="#about">Instagram</a><a href="#about">Contact</a><a href="#about">Shipping & returns</a></div><small>© 2025 Atelier No. 07</small></footer>
    {authOpen && <div className="overlay" onClick={() => setAuthOpen(false)}><aside className="auth-panel" onClick={e => e.stopPropagation()}><button className="auth-close" onClick={() => setAuthOpen(false)}><X size={19}/></button>{user ? <div className="account-view"><div className="account-avatar"><UserRound size={25}/></div><p className="eyebrow">Your atelier account</p><h2>Hello, {user.name.split(' ')[0]}.</h2><p>{user.email}</p><button className="primary" onClick={signOut}>Sign out <ArrowRight size={16}/></button></div> : <><p className="eyebrow">Atelier No. 07</p><h2>{authMode === 'login' ? 'Welcome back.' : 'Join the atelier.'}</h2><p className="auth-subtitle">{authMode === 'login' ? 'Sign in to save your pieces and keep your order history close.' : 'Create an account for a more considered shopping experience.'}</p><form onSubmit={submitAuth}>{authMode === 'register' && <input required placeholder="Your name" value={authForm.name} onChange={e => setAuthForm({...authForm, name: e.target.value})}/>}<input required type="email" placeholder="Email address" value={authForm.email} onChange={e => setAuthForm({...authForm, email: e.target.value})}/><input required minLength="6" type="password" placeholder="Password (6+ characters)" value={authForm.password} onChange={e => setAuthForm({...authForm, password: e.target.value})}/>{authError && <p className="auth-error">{authError}</p>}<button className="primary auth-submit">{authMode === 'login' ? 'Sign in' : 'Create account'} <ArrowRight size={16}/></button></form><button className="auth-switch" onClick={() => {setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError('');}}>{authMode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}</button></>}</aside></div>}
    {cartOpen && <div className="overlay" onClick={() => setCartOpen(false)}><aside className="cart-drawer" onClick={e => e.stopPropagation()}><div className="drawer-head"><div><p className="eyebrow">Your selection</p><h2>Shopping bag <span>({cart.length})</span></h2></div><button onClick={() => setCartOpen(false)}><X/></button></div>{cart.length ? <><div className="cart-items">{cart.map((item, i) => <div className="cart-item" key={`${item._id}-${i}`}><img src={item.image}/><div><h3>{item.name}</h3><p>${item.price}</p></div><button onClick={() => setCart(c => c.filter((_, index) => index !== i))}><X size={15}/></button></div>)}</div><div className="cart-bottom"><div><span>Subtotal</span><strong>${total}</strong></div><button className="primary checkout">Checkout <ArrowRight size={16}/></button></div></> : <div className="empty-cart"><ShoppingBag size={30}/><p>Your bag is waiting for something beautiful.</p><button className="text-button" onClick={() => setCartOpen(false)}>Continue shopping <ArrowRight size={15}/></button></div>}</aside></div>}
    {toast && <div className="toast"><Check size={17}/>{toast}</div>}
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
