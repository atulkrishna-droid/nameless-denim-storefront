import type { PropsWithChildren } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Footer } from './Footer';
import { Header } from './Header';
import { CartDrawer } from '../commerce/CartDrawer';

export function SiteLayout({ children }: PropsWithChildren) {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  return (
    <div className="site-shell">
      <Header />
      <CartDrawer />
      <AnimatePresence mode="wait" initial={false}>
        <motion.main key={location.pathname} id="main-content" className="main-content" tabIndex={-1} initial={reduceMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={reduceMotion ? undefined : { opacity: 0 }} transition={{ duration: reduceMotion ? 0 : 0.18 }}>
          {children}
        </motion.main>
      </AnimatePresence>
      <Footer />
    </div>
  );
}
