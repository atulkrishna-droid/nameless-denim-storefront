export interface ContactFormValues { name: string; email: string; phone: string; subject: string; message: string }
export interface TrackingFormValues { orderId: string; email: string }
export type ValidationErrors<T> = Partial<Record<keyof T, string>>;

const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export function validateContact(values: ContactFormValues): ValidationErrors<ContactFormValues> {
  const errors: ValidationErrors<ContactFormValues> = {};
  if (!values.name.trim()) errors.name = 'Enter your name.';
  if (!validEmail(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (!values.phone.replace(/\D/g, '').match(/^\d{10,15}$/)) errors.phone = 'Enter a phone number with 10 to 15 digits.';
  if (!values.subject.trim()) errors.subject = 'Enter a subject.';
  if (values.message.trim().length < 10) errors.message = 'Enter a message of at least 10 characters.';
  return errors;
}

export function validateTracking(values: TrackingFormValues): ValidationErrors<TrackingFormValues> {
  const errors: ValidationErrors<TrackingFormValues> = {};
  if (!values.orderId.trim()) errors.orderId = 'Enter your order ID.';
  if (!validEmail(values.email.trim())) errors.email = 'Enter a valid billing email address.';
  return errors;
}
