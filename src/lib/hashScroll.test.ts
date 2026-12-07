import { describe, expect, it } from 'vitest';
import { settleAtHash, type HashWindow } from './hashScroll';

/** A window with one section (#voyage), fonts that arrive when told to, and a record of jumps. */
function fakeWindow(hash: string, readyState = 'interactive') {
  let fontsArrive!: () => void;
  const ready = new Promise<void>((r) => (fontsArrive = r));
  const jumps: string[] = [];
  const listeners = new Map<string, Set<() => void>>();
  const win: HashWindow = {
    location: { hash },
    document: {
      readyState,
      documentElement: { style: { scrollBehavior: '' } },
      getElementById: (id) =>
        id === 'voyage' ? { scrollIntoView: () => void jumps.push(`voyage, scrolling ${win.document.documentElement.style.scrollBehavior}`) } : null,
      fonts: { ready },
    },
    addEventListener: (type, fn) => void (listeners.get(type) ?? listeners.set(type, new Set()).get(type)!).add(fn),
    removeEventListener: (type, fn) => void listeners.get(type)?.delete(fn),
  };
  const fire = (type: string) => [...(listeners.get(type) ?? [])].forEach((fn) => fn());
  const fonts = async () => {
    fontsArrive();
    await ready;
    await Promise.resolve();
  };
  return { win, jumps, fire, fonts, listening: (type: string) => listeners.get(type)?.size ?? 0 };
}

describe('opening the page at a section (/#voyage)', () => {
  it('jumps there at once, without the smooth scroll gliding from the top', () => {
    const { win, jumps } = fakeWindow('#voyage');
    win.document.documentElement.style.scrollBehavior = 'smooth';
    settleAtHash(win, () => {});
    expect(jumps).toEqual(['voyage, scrolling auto']);
    expect(win.document.documentElement.style.scrollBehavior).toBe('smooth');
  });

  it('jumps again when the fonts arrive and when the page has loaded, measuring first', async () => {
    const { win, jumps, fire, fonts } = fakeWindow('#voyage');
    const order: string[] = [];
    settleAtHash(win, () => order.push(`measure after ${jumps.length} jumps`));
    await fonts();
    fire('load');
    expect(jumps).toHaveLength(3);
    expect(order).toEqual(['measure after 1 jumps', 'measure after 2 jumps']);
  });

  it('stops jumping once the visitor scrolls for themselves', async () => {
    const { win, jumps, fire, fonts, listening } = fakeWindow('#voyage');
    settleAtHash(win, () => {});
    fire('touchstart');
    await fonts();
    fire('load');
    expect(jumps).toHaveLength(1);
    expect(listening('wheel') + listening('touchstart')).toBe(0);
  });

  it('stops when the page goes away', async () => {
    const { win, jumps, fire, fonts } = fakeWindow('#voyage');
    let measured = 0;
    settleAtHash(win, () => measured++)();
    await fonts();
    fire('load');
    expect(jumps).toHaveLength(1);
    expect(measured).toBe(0);
  });

  it('does not wait for a load that has already happened', async () => {
    const { win, listening } = fakeWindow('#voyage', 'complete');
    settleAtHash(win, () => {});
    expect(listening('load')).toBe(0);
  });
});

describe('opening the page without a section, or at one it does not have', () => {
  for (const hash of ['', '#nowhere']) {
    it(`does not jump (${hash || 'no hash'}), but still re-measures when the fonts arrive`, async () => {
      const { win, jumps, fonts, listening } = fakeWindow(hash);
      let measured = 0;
      settleAtHash(win, () => measured++);
      await fonts();
      expect(jumps).toEqual([]);
      expect(measured).toBe(1);
      expect(listening('touchstart')).toBe(0);
    });
  }
});
