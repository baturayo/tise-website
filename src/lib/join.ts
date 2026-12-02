import { postForm, type ContactResult } from './contact';

/**
 * Asking to join TISE: the request is emailed to the club through Web3Forms, the same way as the
 * contact form, and someone adds the sender to the club's WhatsApp group by hand.
 */
export interface JoinFields {
  name: string;
  /** their WhatsApp number, with its country code */
  phone: string;
  /** optional */
  email: string;
  /** optional: one of `experienceLevels`, or empty */
  experience: string;
  /** the hidden box only bots tick */
  botcheck?: boolean;
}

export type JoinErrors = Partial<Record<'name' | 'phone' | 'email', string>>;

export const experienceLevels = ['Never sailed', 'A few times', 'Regular crew', 'Skipper'] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** + or 00, then 8 to 15 digits, written with spaces, dots, dashes or brackets in between */
const PHONE = /^(\+|00)[\d\s().-]+$/;

/** The number's digits with its country code, as WhatsApp writes them: no + or 00. */
function digits(phone: string): string {
  return phone.trim().replace(/^00/, '').replace(/\D/g, '');
}

export function validateJoin(f: JoinFields): JoinErrors {
  const errors: JoinErrors = {};
  if (!f.name.trim()) errors.name = 'Tell us your name.';
  const n = digits(f.phone).length;
  if (!PHONE.test(f.phone.trim()) || n < 8 || n > 15)
    errors.phone = 'Enter your WhatsApp number with the country code, like +32 470 12 34 56.';
  if (f.email.trim() && !EMAIL.test(f.email.trim())) errors.email = 'Check your email address, like name@example.com, or leave it empty.';
  return errors;
}

/** A link that opens a WhatsApp chat with the number. */
export function whatsappLink(phone: string): string {
  return `https://wa.me/${digits(phone)}`;
}

export async function sendJoin(
  f: JoinFields,
  { key, fetchFn = fetch }: { key: string; fetchFn?: typeof fetch },
): Promise<ContactResult> {
  if (f.botcheck) return { ok: true };
  if (!key) return { ok: false, reason: 'not-configured' };
  const name = f.name.trim();
  const phone = f.phone.trim();
  const email = f.email.trim();
  return postForm(
    {
      access_key: key,
      subject: `Join TISE: ${name}`,
      from_name: 'TISE Sailing Club website',
      name,
      'WhatsApp number': phone,
      'WhatsApp chat': whatsappLink(phone),
      ...(email ? { email, replyto: email } : {}),
      'Sailing experience': f.experience || 'Not given',
      message: `${name} would like to join TISE. Please add them to the WhatsApp group.`,
      botcheck: false,
    },
    fetchFn,
  );
}
