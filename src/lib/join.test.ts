import { describe, expect, it, vi } from 'vitest';
import { CONTACT_ENDPOINT } from './contact';
import { sendJoin, validateJoin, whatsappLink } from './join';

const filled = { name: 'Ada Lovelace', phone: '+32 470 12 34 56', email: 'ada@example.com', experience: 'A few times' };
const ok = () =>
  Promise.resolve(new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } }));

describe('validateJoin', () => {
  it('accepts a name and a WhatsApp number with its country code; email and experience are optional', () => {
    expect(validateJoin(filled)).toEqual({});
    expect(validateJoin({ ...filled, email: '', experience: '' })).toEqual({});
    expect(validateJoin({ ...filled, phone: '0032 (470) 12-34-56' })).toEqual({});
  });

  it('asks for the country code, so the number can be added to WhatsApp', () => {
    const phone = 'Enter your WhatsApp number with the country code, like +32 470 12 34 56.';
    expect(validateJoin({ ...filled, phone: '0470 12 34 56' })).toEqual({ phone });
    expect(validateJoin({ ...filled, phone: '+32 47' })).toEqual({ phone });
    expect(validateJoin({ ...filled, phone: '+32 470 12 34 56 ext 4' })).toEqual({ phone });
    expect(validateJoin({ ...filled, phone: '' })).toEqual({ phone });
  });

  it('says what is missing or wrong, field by field', () => {
    expect(validateJoin({ name: ' ', phone: '+32 470 12 34 56', email: 'ada@', experience: '' })).toEqual({
      name: 'Tell us your name.',
      email: 'Check your email address, like name@example.com, or leave it empty.',
    });
  });
});

describe('whatsappLink', () => {
  it('opens a WhatsApp chat with the number, written in any of the usual ways', () => {
    expect(whatsappLink('+32 470 12 34 56')).toBe('https://wa.me/32470123456');
    expect(whatsappLink('0032 (470) 12-34-56')).toBe('https://wa.me/32470123456');
  });
});

describe('sendJoin', () => {
  it('emails the club everything needed to add them to the WhatsApp group', async () => {
    const fetchFn = vi.fn(ok);
    await expect(sendJoin(filled, { key: 'k-123', fetchFn })).resolves.toEqual({ ok: true });
    const [url, init] = fetchFn.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(CONTACT_ENDPOINT);
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body as string)).toEqual({
      access_key: 'k-123',
      subject: 'Join TISE: Ada Lovelace',
      from_name: 'TISE Sailing Club website',
      name: 'Ada Lovelace',
      'WhatsApp number': '+32 470 12 34 56',
      'WhatsApp chat': 'https://wa.me/32470123456',
      email: 'ada@example.com',
      replyto: 'ada@example.com',
      'Sailing experience': 'A few times',
      message: 'Ada Lovelace would like to join TISE. Please add them to the WhatsApp group.',
      botcheck: false,
    });
  });

  it('leaves out the email and says when they skipped their experience', async () => {
    const fetchFn = vi.fn(ok);
    await sendJoin({ ...filled, email: ' ', experience: '' }, { key: 'k', fetchFn });
    const body = JSON.parse((fetchFn.mock.calls[0] as unknown as [string, RequestInit])[1].body as string);
    expect(body).not.toHaveProperty('email');
    expect(body).not.toHaveProperty('replyto');
    expect(body['Sailing experience']).toBe('Not given');
  });

  it('sends nothing without a key, or for a bot that ticked the hidden box', async () => {
    const fetchFn = vi.fn();
    await expect(sendJoin(filled, { key: '', fetchFn })).resolves.toEqual({ ok: false, reason: 'not-configured' });
    await expect(sendJoin({ ...filled, botcheck: true }, { key: 'k', fetchFn })).resolves.toEqual({ ok: true });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('reports a network failure', async () => {
    const fetchFn = vi.fn(() => Promise.reject(new TypeError('Failed to fetch')));
    await expect(sendJoin(filled, { key: 'k', fetchFn })).resolves.toEqual({ ok: false, reason: 'network' });
  });
});
