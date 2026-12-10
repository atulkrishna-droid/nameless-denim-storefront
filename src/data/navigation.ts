import type { NavItem } from '../types';

export const shopLinks: NavItem[] = [
  { label: 'Shop all', to: '/shop/' },
  { label: 'Denim Jeans', to: '/denim-jeans/' },
  { label: 'Premium Denim', to: '/premium-denim/' },
  { label: 'Plus Size Denim', to: '/plus-size-denim/' },
];

export const companyLinks: NavItem[] = [
  { label: 'About us', to: '/about/' },
  { label: 'Journal', to: '/journal/' },
  { label: 'Contact', to: '/contact/' },
  { label: 'Store locations', to: '/stores/' },
];

export const serviceLinks: NavItem[] = [
  { label: 'Help centre', to: '/help/' },
  { label: 'Track order', to: '/track-order/' },
  { label: 'Shipping', to: '/policies/shipping/' },
  { label: 'Returns & refunds', to: '/policies/returns/' },
];

export const policyLinks: NavItem[] = [
  { label: 'Shipping policy', to: '/policies/shipping/' },
  { label: 'Returns & refunds', to: '/policies/returns/' },
  { label: 'Exchange policy', to: '/policies/exchanges/' },
  { label: 'Cancellation policy', to: '/policies/cancellation/' },
  { label: 'Terms & conditions', to: '/policies/terms/' },
  { label: 'Privacy policy', to: '/policies/privacy/' },
];
