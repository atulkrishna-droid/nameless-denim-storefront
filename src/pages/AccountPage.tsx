import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, LogOut, UserRound } from 'lucide-react';
import { Container } from '../components/ui/Container';
import { useAccount } from '../components/account/AccountProvider';
import { customerApi, type ApiAddress } from '../services/apiClient';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export function AccountPage() {
  const account = useAccount();
  const location = useLocation();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [addresses, setAddresses] = useState<ApiAddress[]>([]);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressForm, setAddressForm] = useState({ fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', postalCode: '', countryCode: 'IN', isDefault: false });
  const mode = location.pathname.endsWith('/register/') ? 'register' : location.pathname.endsWith('/recover/') ? 'recover' : location.pathname.endsWith('/login/') ? 'login' : 'account';
  useDocumentTitle(mode === 'account' ? 'Your account' : mode === 'register' ? 'Create account' : mode === 'recover' ? 'Recover account' : 'Sign in');

  useEffect(() => {
    if (!account.customer || mode !== 'account') return;
    setName(account.customer.name); setPhone(account.customer.phone ?? '');
    customerApi.addresses().then((result) => setAddresses(result.data.addresses)).catch(() => setError('Saved addresses could not be loaded from your account.'));
  }, [account.customer, mode]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setNotice(''); setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      if (mode === 'login') { await account.login(String(form.get('email')), String(form.get('password'))); navigate('/account/'); }
      else if (mode === 'register') {
        const msg = await account.register({ name: String(form.get('name')), email: String(form.get('email')), phone: String(form.get('phone')), password: String(form.get('password')), passwordConfirmation: String(form.get('passwordConfirmation')) });
        setNotice(`${msg} Account sign-in is unavailable until email verification delivery is configured.`);
      } else if (mode === 'recover') {
        const result = await customerApi.forgotPassword(String(form.get('email'))); setNotice(result.data.message);
      }
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'The request could not be completed.'); }
    finally { setBusy(false); }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try { await customerApi.updateProfile({ name, phone }); await account.refresh(); setNotice('Profile changes saved to your account.'); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Profile was not saved.'); }
    finally { setBusy(false); }
  }
  async function addAddress(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try { const result = await customerApi.addAddress(addressForm); setAddresses((items) => [...items, result.data.address]); setAddressForm({ fullName: '', phone: '', addressLine1: '', addressLine2: '', city: '', state: '', postalCode: '', countryCode: 'IN', isDefault: false }); setNotice('Address saved to your account.'); }
    catch (caught) { setError(caught instanceof Error ? caught.message : 'Address was not saved.'); }
    finally { setBusy(false); }
  }
  async function signOut() { setBusy(true); setError(''); try { await account.logout(); setAddresses([]); setNotice('You have signed out.'); } catch { setError('Sign out could not reach the account service.'); } finally { setBusy(false); } }

  if (!account.ready) return <Container className="commerce-page"><p role="status">Checking your account…</p></Container>;
  if (mode === 'account' && account.customer) return <Container className="commerce-page account-page"><p className="eyebrow">THE DENIM PROJECT / ACCOUNT</p><h1>Your account</h1><p>Signed in as {account.customer.email}</p>
    {account.customer.emailVerified && <p className="account-note">Email verified</p>}
    <form className="account-form" onSubmit={saveProfile}><h2>Profile</h2><label>Name<input required maxLength={120} value={name} onChange={(event) => setName(event.target.value)} /></label><label>Phone<input maxLength={24} value={phone} onChange={(event) => setPhone(event.target.value)} /></label><button className="button button--primary" disabled={busy}>Save profile</button></form>
    <section className="account-form"><h2>Saved addresses</h2>{addresses.map((item) => <article className="account-address" key={item.id}><strong>{item.fullName}{item.isDefault ? ' · Default' : ''}</strong><p>{item.addressLine1}{item.addressLine2 ? `, ${item.addressLine2}` : ''}<br />{item.city}, {item.state} {item.postalCode}</p><button className="text-button" type="button" onClick={async () => { try { await customerApi.setDefaultAddress(item.id); setAddresses((current) => current.map((entry) => ({ ...entry, isDefault: entry.id === item.id }))); } catch { setError('Default address was not changed.'); } }}>Make default</button><button className="text-button" type="button" onClick={async () => { try { await customerApi.deleteAddress(item.id); setAddresses((current) => current.filter((entry) => entry.id !== item.id)); } catch { setError('Address was not deleted.'); } }}>Remove</button></article>)}
      <form className="account-address-form" onSubmit={addAddress}><h3>Add an address</h3><label>Full name<input required value={addressForm.fullName} onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}/></label><label>Phone<input required value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}/></label><label>Address line 1<input required value={addressForm.addressLine1} onChange={(e) => setAddressForm({ ...addressForm, addressLine1: e.target.value })}/></label><label>Address line 2<input value={addressForm.addressLine2} onChange={(e) => setAddressForm({ ...addressForm, addressLine2: e.target.value })}/></label><div className="account-form-row"><label>City<input required value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}/></label><label>State<input required value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}/></label><label>PIN code<input required value={addressForm.postalCode} onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}/></label></div><label className="checkbox-label"><input type="checkbox" checked={addressForm.isDefault} onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}/> Set as default</label><button className="button button--secondary" disabled={busy}>Save address</button></form>
    </section>
    <p><Link to="/account/orders/">Order history <ArrowRight size={14}/></Link> · <Link to="/wishlist/">Wishlist</Link></p><button className="button button--secondary" type="button" disabled={busy} onClick={() => void signOut()}><LogOut size={15}/> Sign out</button>
    {notice && <p role="status">{notice}</p>}{error && <p className="form-error" role="alert">{error}</p>}
  </Container>;
  if (location.pathname.endsWith('/addresses/')) return <Container className="commerce-page"><p className="eyebrow">THE DENIM PROJECT / ACCOUNT</p><h1>Saved addresses</h1><p>{account.customer ? 'Manage addresses from your account page.' : 'Sign in to view saved addresses.'}</p><Link to={account.customer ? '/account/' : '/account/login/'}>Continue <ArrowRight size={14}/></Link></Container>;
  if (location.pathname.endsWith('/orders/')) return <Container className="commerce-page"><p className="eyebrow">THE DENIM PROJECT / ACCOUNT</p><h1>Order history</h1><p>Order history is available for authenticated accounts. This storefront cannot create orders until approved transaction providers are configured.</p>{account.customer ? <p>No order records are available.</p> : <Link to="/account/login/">Sign in to view orders</Link>}</Container>;
  return <Container className="commerce-page account-page"><p className="eyebrow">THE DENIM PROJECT / CUSTOMER ACCOUNT</p><UserRound size={24}/><h1>{mode === 'register' ? 'Create your account' : mode === 'recover' ? 'Password recovery' : 'Sign in'}</h1>
    {account.message && <p role="status">{account.message}</p>}{account.customer && <p>You are signed in as {account.customer.email}. <Link to="/account/">Open your account</Link></p>}
    <form className="account-form" onSubmit={submit}>
      {mode === 'register' && <label>Name<input name="name" required maxLength={120}/></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required/></label>
      {mode === 'register' && <label>Phone<input name="phone" autoComplete="tel"/></label>}
      {mode !== 'recover' && <label>Password<input name="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={12}/></label>}
      {mode === 'register' && <label>Confirm password<input name="passwordConfirmation" type="password" autoComplete="new-password" required minLength={12}/></label>}
      <button className="button button--primary" disabled={busy}>{busy ? 'Please wait…' : mode === 'register' ? 'Create account' : mode === 'recover' ? 'Request reset instructions' : 'Sign in'}</button>
    </form>
    {notice && <p role="status">{notice}</p>}{error && <p className="form-error" role="alert">{error}</p>}
    <nav className="account-links" aria-label="Account options">{mode !== 'login' && <Link to="/account/login/">Sign in</Link>}{mode !== 'register' && <Link to="/account/register/">Create account</Link>}{mode !== 'recover' && <Link to="/account/recover/">Forgot password?</Link>}</nav>
    {!account.customer && <p>Guest shopping remains available. <Link to="/shop/">Continue shopping</Link></p>}
    <ApiStatus />
  </Container>;
}

function ApiStatus() { const account = useAccount(); return account.message ? <p className="account-note">{account.message}</p> : null; }
