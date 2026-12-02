import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { experienceLevels } from '../lib/join';
import { JoinTise } from './JoinTise';

describe('JoinTise', () => {
  const html = renderToString(<JoinTise />);

  it('is a single button until it is pressed: the form waits in a closed pop-up', () => {
    expect(html).toMatch(/<button[^>]*aria-haspopup="dialog"[^>]*>Join TISE<\/button>/);
    expect(html).toMatch(/<dialog(?![^>]*\bopen\b)[^>]*>/);
  });

  it('asks for a name and a WhatsApp number, and optionally an email and their sailing experience', () => {
    for (const label of ['Name', 'WhatsApp number', 'Email (optional)', 'Sailing experience (optional)'])
      expect(html).toContain(`>${label}</label>`);
    expect(html).toContain('type="tel"');
    expect(html).toMatch(/autocomplete="tel"/i);
    for (const level of experienceLevels) expect(html).toContain(`>${level}</option>`);
  });

  it('says the number is for the WhatsApp group, where other members will see it', () => {
    expect(html).toContain('WhatsApp group');
    expect(html).toContain('members can see your number');
  });
});
