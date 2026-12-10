import { useState, type FormEvent } from 'react';
import { Search } from 'lucide-react';
import type { TrackingFormValues } from '../../services/businessForms';
import { validateTracking } from '../../services/businessForms';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Container } from '../../components/ui/Container';
import { EditorialPageHeader } from '../../components/content/EditorialPageHeader';

const empty: TrackingFormValues = { orderId: '', email: '' };
export function TrackingPage() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof TrackingFormValues, string>>>({});
  const [feedback, setFeedback] = useState('');
  useDocumentTitle('Track order');
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const next = validateTracking(values); setErrors(next); setFeedback(Object.keys(next).length ? '' : 'Order tracking is not connected. No order lookup was made and no shipment status is available.'); };
  return <Container className="content-page tracking-page"><EditorialPageHeader eyebrow="CUSTOMER CARE / ORDER TRACKING" title="Your order, in view." intro="Enter an order ID and billing email to prepare a tracking request. This storefront does not yet connect to a tracking service."/><form className="tracking-form" onSubmit={submit} noValidate><label>Order ID<input autoComplete="off" value={values.orderId} aria-invalid={Boolean(errors.orderId)} aria-describedby={errors.orderId ? 'tracking-error-id' : undefined} onChange={(event) => { setValues({ ...values, orderId: event.target.value }); setFeedback(''); }}/>{errors.orderId && <span className="form-error" id="tracking-error-id">{errors.orderId}</span>}</label><label>Billing email<input type="email" autoComplete="email" value={values.email} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'tracking-error-email' : undefined} onChange={(event) => { setValues({ ...values, email: event.target.value }); setFeedback(''); }}/>{errors.email && <span className="form-error" id="tracking-error-email">{errors.email}</span>}</label><button className="button button--primary" type="submit"><Search size={16}/> Check tracking availability</button><p className="form-feedback" role="status">{feedback || 'Tracking integration unavailable. Submitting this form does not retrieve or send order information.'}</p></form></Container>;
}
