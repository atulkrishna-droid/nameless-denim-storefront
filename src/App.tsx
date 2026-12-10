import { Suspense, lazy } from 'react';
import { Route, Routes, useRouteError } from 'react-router-dom';
import { SiteLayout } from './components/layout/SiteLayout';
import { CartProvider } from './components/commerce/CartProvider';
import { AccountProvider } from './components/account/AccountProvider';
import { ErrorPage, LoadingPage, NotFoundPage, PlaceholderPage } from './pages/PlaceholderPage';
import { businessRoutes } from './data/businessContent';

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const CatalogPage = lazy(() => import('./pages/CatalogPage').then((module) => ({ default: module.CatalogPage })));
const ProductPage = lazy(() => import('./pages/ProductPage').then((module) => ({ default: module.ProductPage })));
const CartPage = lazy(() => import('./pages/CartPage').then((module) => ({ default: module.CartPage })));
const WishlistPage = lazy(() => import('./pages/WishlistPage').then((module) => ({ default: module.WishlistPage })));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage').then((module) => ({ default: module.CheckoutPage })));
const AccountPage = lazy(() => import('./pages/AccountPage').then((module) => ({ default: module.AccountPage })));
const AboutPage = lazy(() => import('./pages/content/AboutPage').then((module) => ({ default: module.AboutPage })));
const ContactPage = lazy(() => import('./pages/content/ContactPage').then((module) => ({ default: module.ContactPage })));
const HelpPage = lazy(() => import('./pages/content/HelpPage').then((module) => ({ default: module.HelpPage })));
const JournalPage = lazy(() => import('./pages/content/JournalPage').then((module) => ({ default: module.JournalPage })));
const JournalArticlePage = lazy(() => import('./pages/content/JournalPage').then((module) => ({ default: module.JournalArticlePage })));
const LocationsPage = lazy(() => import('./pages/content/LocationsPage').then((module) => ({ default: module.LocationsPage })));
const TrackingPage = lazy(() => import('./pages/content/TrackingPage').then((module) => ({ default: module.TrackingPage })));
const PolicyPage = lazy(() => import('./pages/content/PolicyPage').then((module) => ({ default: module.PolicyPage })));
const placeholderRoutes = ['/account/profile/'];

function App() {
  return (
    <AccountProvider><CartProvider><SiteLayout>
      <Suspense fallback={<LoadingPage />}>
        <Routes>
          <Route path="/" element={<HomePage />} errorElement={<RouteErrorBoundary />} />
          <Route path="/shop/" element={<CatalogPage />} errorElement={<RouteErrorBoundary />} />
          <Route path="/denim-jeans/" element={<CatalogPage collection="denim-jeans" />} errorElement={<RouteErrorBoundary />} />
          <Route path="/premium-denim/" element={<CatalogPage collection="premium-denim" />} errorElement={<RouteErrorBoundary />} />
          <Route path="/plus-size-denim/" element={<CatalogPage collection="plus-size-denim" />} errorElement={<RouteErrorBoundary />} />
          <Route path="/search/" element={<CatalogPage search />} errorElement={<RouteErrorBoundary />} />
          <Route path="/products/:slug/" element={<ProductPage />} errorElement={<RouteErrorBoundary />} />
          <Route path="/p/:slug/" element={<ProductPage />} errorElement={<RouteErrorBoundary />} />
          <Route path="/wishlist/" element={<WishlistPage />} errorElement={<RouteErrorBoundary />} />
          <Route path="/cart/" element={<CartPage />} errorElement={<RouteErrorBoundary />} />
          <Route path="/checkout/" element={<CheckoutPage />} errorElement={<RouteErrorBoundary />} />
          <Route path={businessRoutes.about} element={<AboutPage />} errorElement={<RouteErrorBoundary />} />
          <Route path={businessRoutes.contact} element={<ContactPage />} errorElement={<RouteErrorBoundary />} />
          <Route path={businessRoutes.help} element={<HelpPage />} errorElement={<RouteErrorBoundary />} />
          <Route path={businessRoutes.journal} element={<JournalPage />} errorElement={<RouteErrorBoundary />} />
          <Route path={businessRoutes.article} element={<JournalArticlePage />} errorElement={<RouteErrorBoundary />} />
          <Route path={businessRoutes.stores} element={<LocationsPage />} errorElement={<RouteErrorBoundary />} />
          <Route path={businessRoutes.tracking} element={<TrackingPage />} errorElement={<RouteErrorBoundary />} />
          <Route path={businessRoutes.policy} element={<PolicyPage />} errorElement={<RouteErrorBoundary />} />
          <Route path="/account/*" element={<AccountPage />} errorElement={<RouteErrorBoundary />} />
          {placeholderRoutes.filter((path) => !path.startsWith('/account/')).map((path) => <Route key={path} path={path} element={<PlaceholderPage />} errorElement={<RouteErrorBoundary />} />)}
          <Route path="*" element={<NotFoundPage />} errorElement={<RouteErrorBoundary />} />
        </Routes>
      </Suspense>
    </SiteLayout></CartProvider></AccountProvider>
  );
}

function RouteErrorBoundary() {
  useRouteError();
  return <ErrorPage />;
}

export default App;
