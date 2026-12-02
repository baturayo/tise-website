import { useId, useRef, useState, type FormEvent } from 'react';
import { experienceLevels, sendJoin, validateJoin, type JoinErrors, type JoinFields } from '../lib/join';

/** Set at build time from the repository variable WEB3FORMS_KEY, as for the contact form. */
const KEY: string = import.meta.env.VITE_WEB3FORMS_KEY ?? '';

type Status = { state: 'idle' } | { state: 'sending' } | { state: 'sent'; name: string } | { state: 'failed'; text: string };

const FIELDS = ['name', 'phone', 'email'] as const;

/**
 * "Join TISE": one button, and the form in a pop-up. The request is emailed to the club, and they add
 * the sender to the club's WhatsApp group.
 */
export function JoinTise() {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<JoinErrors>({});
  const [status, setStatus] = useState<Status>({ state: 'idle' });

  const open = () => {
    dialog.current?.showModal();
    (form.current?.elements.namedItem('name') as HTMLElement | null)?.focus();
  };
  const close = () => dialog.current?.close();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const fields: JoinFields = {
      name: String(data.get('name') ?? ''),
      phone: String(data.get('phone') ?? ''),
      email: String(data.get('email') ?? ''),
      experience: String(data.get('experience') ?? ''),
      botcheck: data.get('botcheck') === 'on',
    };
    const found = validateJoin(fields);
    setErrors(found);
    const first = FIELDS.find((f) => found[f]);
    if (first) {
      (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setStatus({ state: 'sending' });
    const result = await sendJoin(fields, { key: KEY });
    if (result.ok) {
      setStatus({ state: 'sent', name: fields.name.trim().split(/\s+/)[0] });
      return;
    }
    setStatus({
      state: 'failed',
      text:
        result.reason === 'network'
          ? "It didn't send because the connection dropped. Check you're online and try again."
          : "It didn't send. Try again in a few minutes, or message us on Instagram.",
    });
  }

  const field = (name: (typeof FIELDS)[number]) => ({
    id: `${id}-${name}`,
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${id}-${name}-error` : name === 'phone' ? `${id}-phone-hint` : undefined,
  });
  const error = (name: (typeof FIELDS)[number]) =>
    errors[name] && (
      <p className="contact__error" id={`${id}-${name}-error`}>
        {errors[name]}
      </p>
    );

  return (
    <>
      <button type="button" className="btn btn--primary" aria-haspopup="dialog" onClick={open}>
        Join TISE
      </button>
      {/* Escape, the close button or a click outside the panel closes it */}
      <dialog
        ref={dialog}
        className="join"
        aria-labelledby={`${id}-title`}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className="contact join__panel">
          <div className="join__head">
            <h2 className="join__title" id={`${id}-title`}>
              Join TISE
            </h2>
            <button type="button" className="join__close" onClick={close} aria-label="Close">
              ×
            </button>
          </div>
          {status.state === 'sent' ? (
            <div role="status">
              <p className="join__done">Thanks, {status.name}.</p>
              <p className="join__lede">We'll add you to the TISE WhatsApp group, where we plan our sailing. See you on the water!</p>
              <button type="button" className="btn btn--primary contact__send" onClick={close}>
                Close
              </button>
            </div>
          ) : (
            <form ref={form} onSubmit={onSubmit} noValidate>
              <p className="join__lede">Leave your number and we'll add you to the club's WhatsApp group, where we plan our sailing.</p>
              <div className="contact__field">
                <label htmlFor={`${id}-name`}>Name</label>
                <input type="text" autoComplete="name" {...field('name')} />
                {error('name')}
              </div>
              <div className="contact__field">
                <label htmlFor={`${id}-phone`}>WhatsApp number</label>
                <input type="tel" autoComplete="tel" inputMode="tel" placeholder="+32 470 12 34 56" {...field('phone')} />
                {error('phone') || (
                  <p className="join__hint" id={`${id}-phone-hint`}>
                    With the country code
                  </p>
                )}
              </div>
              <div className="contact__field">
                <label htmlFor={`${id}-email`}>Email (optional)</label>
                <input type="email" autoComplete="email" inputMode="email" {...field('email')} />
                {error('email')}
              </div>
              <div className="contact__field">
                <label htmlFor={`${id}-experience`}>Sailing experience (optional)</label>
                <select id={`${id}-experience`} name="experience" defaultValue="">
                  <option value="">Choose…</option>
                  {experienceLevels.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </div>
              {/* only bots fill this in */}
              <input className="contact__trap" type="checkbox" name="botcheck" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <button className="btn btn--primary contact__send" type="submit" disabled={status.state === 'sending'}>
                {status.state === 'sending' ? 'Sending…' : 'Send'}
              </button>
              <p className="contact__status" role="status">
                {status.state === 'failed' ? status.text : ''}
              </p>
              <p className="contact__note">
                We use your number only to add you to the group, where its members can see your number. Sent by Web3Forms.
              </p>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
