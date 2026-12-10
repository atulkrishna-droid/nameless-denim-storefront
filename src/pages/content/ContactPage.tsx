import { useState, type FormEvent } from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { provisionalBusinessDetails } from '../../data/businessContent';
import { validateContact, type ContactFormValues } from '../../services/businessForms';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { Container } from '../../components/ui/Container';
import { EditorialPageHeader } from '../../components/content/EditorialPageHeader';

const empty: ContactFormValues = { name: '', email: '', phone: '', subject: '', message: '' };
export function ContactPage() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactFormValues, string>>>({});
  const [feedback, setFeedback] = useState('');
  useDocumentTitle('Contact NAMeless');
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); const next = validateContact(values); setErrors(next); setFeedback(Object.keys(next).length ? '' : 'Your details are valid, but contact form delivery is not configured. Your message was not sent. Please use the published email or phone after reconfirming the details below.'); };
  const field = (key: keyof ContactFormValues, label: string, type = 'text') => <label key={key} className={key === 'message' ? 'form-field form-field--wide' : 'form-field'}>{label}{key === 'message' ? <textarea rows={5} value={values[key]} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `contact-error-${key}` : undefined} onChange={(event) => { setValues({ ...values, message: event.target.value }); setFeedback(''); }}/> : <input type={type} value={values[key]} aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `contact-error-${key}` : undefined} onChange={(event) => { setValues({ ...values, [key]: event.target.value }); setFeedback(''); }}/>}{errors[key] && <span className="form-error" id={`contact-error-${key}`}>{errors[key]}</span>}</label>;
  return <Container className="content-page contact-page"><EditorialPageHeader eyebrow="CUSTOMER CARE / GET IN TOUCH" title="Let’s talk denim." intro="Public business details are shown below as provisional references and require owner reconfirmation." />
    <div className="contact-layout"><form className="business-form" onSubmit={submit} noValidate><h2>Send a message</h2><p>Form delivery is not connected. Submitted details will not be transmitted or stored.</p><div className="business-form__grid">{field('name', 'Name')}{field('email', 'Email', 'email')}{field('phone', 'Phone', 'tel')}{field('subject', 'Subject')}{field('message', 'Message')}</div><button className="button button--primary" type="submit">Check message details</button><p className="form-feedback" role="status">{feedback}</p></form>
      <aside className="contact-details"><p className="eyebrow">PROVISIONAL PUBLIC DETAILS</p><div className="contact-card"><MapPin/><h2>Head office</h2><p>{provisionalBusinessDetails.headOffice.name}</p><address>{provisionalBusinessDetails.headOffice.address}</address></div><div className="contact-card"><MapPin/><h2>Retail outlet</h2><p>{provisionalBusinessDetails.retailOutlet.name}</p><address>{provisionalBusinessDetails.retailOutlet.address}</address><p>Opening hours have not been verified.</p></div><div className="contact-channel"><Phone size={17}/><a href={`tel:${provisionalBusinessDetails.phone.replaceAll(' ', '')}`}>{provisionalBusinessDetails.phone}</a></div><div className="contact-channel"><Mail size={17}/><a href={`mailto:${provisionalBusinessDetails.email}`}>{provisionalBusinessDetails.email}</a></div><p className="provisional-note">{provisionalBusinessDetails.status}</p></aside>
    </div></Container>;
}
