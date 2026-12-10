import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Heart, Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { companyLinks, shopLinks } from '../../data/navigation';
import { IconButton } from '../ui/IconButton';
import { Container } from '../ui/Container';
import { useWishlist } from '../../hooks/useWishlist';
import { useCartContext } from '../commerce/CartProvider';
import { shouldCloseDrawerForRouteChange } from '../../utils/navigation';

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchMessage, setSearchMessage] = useState('Search the catalogue');
  const navigate = useNavigate();
  const location = useLocation();
  const previousPathRef = useRef(location.pathname);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const menuPanelRef = useRef<HTMLElement>(null);
  const wishlist = useWishlist();
  const cart = useCartContext();
  const reduceMotion = useReducedMotion();
  const transition = reduceMotion ? { duration: 0 } : { duration: 0.2 };
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    window.requestAnimationFrame(() => menuButtonRef.current?.focus());
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const previousDocumentOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const focusFirst = window.requestAnimationFrame(() => menuPanelRef.current?.querySelector<HTMLElement>('button, a[href]')?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
      }
      if (event.key === 'Tab' && menuPanelRef.current) {
        const focusable = [...menuPanelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]')];
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusFirst);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overflow = previousDocumentOverflow;
    };
  }, [closeMenu, menuOpen]);

  useEffect(() => {
    const previousPath = previousPathRef.current;
    previousPathRef.current = location.pathname;
    if (shouldCloseDrawerForRouteChange(menuOpen, previousPath, location.pathname)) closeMenu();
  }, [closeMenu, location.pathname, menuOpen]);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="announcement" role="note">
        <span>THE DENIM PROJECT</span><span aria-hidden="true">·</span><span>BUILT DIFFERENT</span>
      </div>
      <header className="site-header">
        <Container className="header-row">
          <IconButton ref={menuButtonRef} className="mobile-menu-trigger" label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setMenuOpen((open) => !open)} aria-expanded={menuOpen} aria-haspopup="dialog" aria-controls="mobile-navigation">
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </IconButton>
          <Link to="/" className="brand-mark" aria-label="NAMeless Denim home">
            <img src="/assets/logo/nameless-logo.webp" width="185" height="85" alt="NAMeless Denim" />
          </Link>
          <div className="header-actions">
            <IconButton label="Search" onClick={() => document.getElementById('site-search')?.focus()}><Search size={19} /></IconButton>
            <Link className="icon-button header-account" to="/account/" aria-label="Account"><UserRound size={19} /></Link>
            <Link className="icon-button" to="/wishlist/" aria-label={`Wishlist, ${wishlist.ids.length} saved items`}><Heart size={19} />{wishlist.ids.length > 0 && <span className="cart-count">{wishlist.ids.length}</span>}</Link>
            <Link className="icon-button" to="/cart/" aria-label={`Cart, ${cart.count} items`}><ShoppingBag size={19} />{cart.count > 0 && <span className="cart-count">{cart.count}</span>}</Link>
          </div>
        </Container>
        <div className="desktop-nav-row"><nav className="desktop-nav" aria-label="Main navigation">
            {shopLinks.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => isActive ? 'nav-link is-active' : 'nav-link'}>{item.label}</NavLink>
            ))}
            <NavLink to="/about/" className={({ isActive }) => isActive ? 'nav-link is-active' : 'nav-link'}>About</NavLink>
          </nav></div>
        <div className="search-row">
          <Container>
            <form className="search-form" role="search" onSubmit={(event) => { event.preventDefault(); const query = new FormData(event.currentTarget).get('query')?.toString().trim(); if (query) navigate(`/search/?q=${encodeURIComponent(query)}`); else setSearchMessage('Enter a search term.'); }}>
              <Search size={16} aria-hidden="true" />
              <label className="sr-only" htmlFor="site-search">Search products</label>
              <input id="site-search" name="query" type="search" placeholder="Search denim" onChange={() => setSearchMessage('Search the catalogue')} />
              <span className="search-note" aria-live="polite">{searchMessage}</span>
            </form>
          </Container>
        </div>
      </header>
      {createPortal(<AnimatePresence>
        {menuOpen && <>
          <motion.button className="mobile-nav-backdrop" type="button" aria-label="Close navigation menu" onClick={closeMenu} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={transition} />
          <motion.aside id="mobile-navigation" ref={menuPanelRef} className="mobile-nav" role="dialog" aria-modal="true" aria-labelledby="mobile-navigation-title" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={reduceMotion ? { duration: 0 } : { type: 'tween', duration: .24, ease: 'easeOut' }}>
            <div className="mobile-nav__header"><Link to="/" className="mobile-nav__brand" aria-label="NAMeless Denim home"><img src="/assets/logo/nameless-logo.webp" width="148" height="68" alt="NAMeless Denim" /></Link><span id="mobile-navigation-title" className="sr-only">Main navigation</span><IconButton label="Close navigation menu" onClick={closeMenu}><X size={21} /></IconButton></div>
            <nav className="mobile-nav__primary" aria-label="Main navigation">
              <NavLink onClick={closeMenu} to="/">Home<span aria-hidden="true">↗</span></NavLink>
              {shopLinks.map((item) => <NavLink onClick={closeMenu} key={item.to} to={item.to}>{item.label}<span aria-hidden="true">↗</span></NavLink>)}
              {companyLinks.filter((item) => ['/about/', '/contact/'].includes(item.to)).map((item) => <NavLink onClick={closeMenu} key={item.to} to={item.to}>{item.label}<span aria-hidden="true">↗</span></NavLink>)}
            </nav>
            <div className="mobile-nav__account" aria-label="Your account and shopping">
              <Link onClick={closeMenu} to="/account/"><UserRound size={18} /> Account</Link>
              <Link onClick={closeMenu} to="/wishlist/"><Heart size={18} /> Wishlist <span>{wishlist.ids.length || ''}</span></Link>
              <Link onClick={closeMenu} to="/cart/"><ShoppingBag size={18} /> Cart <span>{cart.count || ''}</span></Link>
            </div>
          </motion.aside>
        </>}
      </AnimatePresence>, document.body)}
    </>
  );
}
