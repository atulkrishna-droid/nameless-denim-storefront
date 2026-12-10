import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { companyLinks, policyLinks, serviceLinks, shopLinks } from '../../data/navigation';
import { Container } from '../ui/Container';

export function Footer() {
  return (
    <footer className="site-footer">
      <Container>
        <div className="footer-top">
          <div className="footer-brand">
            <Link className="footer-brand__logo" to="/" aria-label="NAMeless Denim home"><img src="/assets/logo/nameless-logo.webp" width="148" height="68" alt="NAMeless Denim" /></Link>
            <p>THE DENIM PROJECT<br />GREY. WHITE. BLACK DENIM.</p>
          </div>
          <FooterGroup title="Shop" links={shopLinks} />
          <FooterGroup title="Your account" links={[{ label: 'Account', to: '/account/' }, { label: 'Wishlist', to: '/wishlist/' }, { label: 'Cart', to: '/cart/' }]} />
          <FooterGroup title="Company" links={companyLinks} />
          <FooterGroup title="Support" links={serviceLinks} />
          <FooterGroup title="Policies" links={policyLinks} />
          <div className="footer-group">
            <h2>Follow</h2>
            <a href="https://www.instagram.com/namelessdenim.in/" target="_blank" rel="noreferrer">Instagram <ArrowUpRight size={14} /></a>
            <p className="footer-note">Official social profile</p>
          </div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} NAMeless Denim</span><span>THE DENIM PROJECT</span><Link to="/policies/privacy/">Privacy</Link></div>
      </Container>
    </footer>
  );
}

function FooterGroup({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return <div className="footer-group"><h2>{title}</h2>{links.map((link) => <Link key={link.to} to={link.to}>{link.label}</Link>)}</div>;
}
