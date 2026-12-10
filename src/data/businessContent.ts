export interface JournalReference {
  slug: string;
  title: string;
  publishedOn: string;
  contentStatus: 'title-and-date-verified-content-pending';
}

export interface PolicyReference {
  slug: string;
  title: string;
  reviewNote: string;
}

export const brandStory = {
  started: '2018',
  firstLabel: 'Torino',
  origin: 'Torino Fashion Store',
  evolved: '2022',
  firstDenim: 'The first classic black jeans became the foundation of The Black Denim Project.',
  operatingCompany: 'PanAsian Apparel Private Limited',
} as const;

export const provisionalBusinessDetails = {
  headOffice: {
    name: 'PanAsian Apparel Private Limited / NAMeless Denim',
    address: 'Aoo2, Nandi Citadel, Akshaya Vana, Bengaluru, Karnataka 560076',
  },
  retailOutlet: {
    name: 'Torino Fashion Store',
    address: '94/115 Mecricar Road, RS Puram, Coimbatore, Tamil Nadu 641002',
  },
  phone: '+91 8217865767',
  email: 'sales@namelessdenim.in',
  status: 'Published details from the reference site; owner reconfirmation is required before launch.',
} as const;

export const journalReferences: JournalReference[] = [
  { slug: 'indian-homegrown-brand-smart-alternative-fast-fashion', title: 'Indian Homegrown Brand: The Smart Alternative to Fast Fashion', publishedOn: '2025-03-01', contentStatus: 'title-and-date-verified-content-pending' },
  { slug: 'shop-denim-mens-jeans-online-india-budget-picks', title: 'Shop Denim Men’s Jeans Online in India: Best Budget Picks', publishedOn: '2025-02-19', contentStatus: 'title-and-date-verified-content-pending' },
  { slug: 'unisex-jeans-online-india-style-comfort', title: 'Unisex Jeans Online in India: The Perfect Blend of Style and Comfort', publishedOn: '2025-02-08', contentStatus: 'title-and-date-verified-content-pending' },
  { slug: 'homegrown-clothing-brand-india-future-fashion', title: 'Homegrown Clothing Brand in India: The Future of Sustainable Fashion', publishedOn: '2025-02-05', contentStatus: 'title-and-date-verified-content-pending' },
];

export const policies: PolicyReference[] = [
  { slug: 'shipping', title: 'Shipping Policy', reviewNote: 'The published shipping page includes charges and timelines, but related cancellation and return clauses require reconciliation. No shipping commitment is republished here pending owner approval.' },
  { slug: 'returns', title: 'Returns and Refund Policy', reviewNote: 'The linked policy page could not be retrieved during research. Approved return eligibility, refund method and timelines are required.' },
  { slug: 'exchanges', title: 'Exchange Policy', reviewNote: 'A published shipping page mentions exchanges for damaged or defective items, but the complete current exchange rules require owner confirmation.' },
  { slug: 'cancellation', title: 'Cancellation Policy', reviewNote: 'Cancellation terms appear within the published shipping policy and need reconciliation and separate owner-approved wording.' },
  { slug: 'terms', title: 'Terms and Conditions', reviewNote: 'The researched terms page contains unresolved jurisdiction template placeholders. Do not publish it as final legal wording.' },
  { slug: 'privacy', title: 'Privacy Policy', reviewNote: 'The researched privacy page is generic and does not establish data practices for this new checkout, accounts, or integrations. New owner-approved legal review is required.' },
];

export const businessRoutes = {
  about: '/about/', contact: '/contact/', help: '/help/', journal: '/journal/',
  article: '/journal/:slug/', stores: '/stores/', tracking: '/track-order/',
  shipping: '/policies/shipping/', returns: '/policies/returns/', exchanges: '/policies/exchanges/',
  cancellation: '/policies/cancellation/', terms: '/policies/terms/', privacy: '/policies/privacy/',
  policy: '/policies/:slug/',
} as const;

export type FaqCategory = 'Orders' | 'Shipping' | 'Returns' | 'Exchanges' | 'Payments' | 'Size and fit' | 'Products' | 'Customer support';
export const faqCategories: FaqCategory[] = ['Orders', 'Shipping', 'Returns', 'Exchanges', 'Payments', 'Size and fit', 'Products', 'Customer support'];
export const faqItems = [
  { category: 'Orders', question: 'Can I place an order through this storefront?', answer: 'Order placement and payment are not connected in this independent storefront yet.' },
  { category: 'Shipping', question: 'What are the current shipping charges and delivery times?', answer: 'The published terms need owner review before current charges or delivery estimates can be displayed.' },
  { category: 'Returns', question: 'How do I request a return or refund?', answer: 'The current returns and refund wording is awaiting owner approval. Please use the published contact channel for assistance; delivery of this storefront contact form is not configured.' },
  { category: 'Exchanges', question: 'What is the exchange policy?', answer: 'Current exchange eligibility and steps require owner confirmation.' },
  { category: 'Payments', question: 'Which payment methods are accepted?', answer: 'A payment provider is not connected to this storefront.' },
  { category: 'Size and fit', question: 'How can I choose my denim size?', answer: 'Product-specific size and stock information will appear when approved product variants are available. No approved product records are currently published.' },
  { category: 'Products', question: 'Are all styles currently available?', answer: 'The public catalogue is not yet populated with owner-approved product and stock records.' },
  { category: 'Customer support', question: 'How can I contact NAMeless?', answer: 'The public reference lists sales@namelessdenim.in and +91 8217865767. These details are provisional and need owner reconfirmation.' },
] satisfies Array<{ category: FaqCategory; question: string; answer: string }>;

export function getJournalReference(slug: string): JournalReference | undefined { return journalReferences.find((article) => article.slug === slug); }
export function getPolicyReference(slug: string): PolicyReference | undefined { return policies.find((policy) => policy.slug === slug); }
