import { motion, useReducedMotion } from 'framer-motion';

export function EditorialPageHeader({ eyebrow, title, intro }: { eyebrow: string; title: string; intro?: string }) {
  const reduceMotion = useReducedMotion();
  return <motion.header className="editorial-page-header" initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .3 }}>
    <p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{intro && <p className="editorial-page-header__intro">{intro}</p>}
  </motion.header>;
}
