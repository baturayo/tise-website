/**
 * A link to one of the page's sections (tisesailing.com/#voyage) should open on that section. The
 * browser's own jump can't be relied on here: the page is hidden until the app has rendered it, and
 * it keeps moving after that, as the hero's pinned voyage adds space and the web fonts re-wrap the
 * text. So the app jumps itself, and again each time the page moves, until the visitor scrolls.
 */

/** The parts of `window` this needs, so it can be tested without a browser. */
export interface HashWindow {
  location: { hash: string };
  document: {
    readyState: string;
    documentElement: { style: { scrollBehavior: string } };
    getElementById(id: string): { scrollIntoView(options?: ScrollIntoViewOptions): void } | null;
    fonts?: { ready: Promise<unknown> };
  };
  addEventListener(type: string, listener: () => void, options?: AddEventListenerOptions | boolean): void;
  removeEventListener(type: string, listener: () => void, options?: EventListenerOptions | boolean): void;
}

/** What tells us the visitor has started scrolling for themselves. */
export const VISITOR_SCROLLS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

/** The section the address points to (#voyage), if the page has it. */
export function hashTarget(win: HashWindow) {
  const id = decodeURIComponent(win.location.hash.slice(1));
  return id ? win.document.getElementById(id) : null;
}

/**
 * Puts the section at the top of the window at once. The page scrolls smoothly, which would glide
 * there from the top instead, so that is switched off for the jump. (`behavior: 'instant'` would do
 * the same, but older Safari rejects it.)
 */
export function jumpTo(win: HashWindow, target: { scrollIntoView(options?: ScrollIntoViewOptions): void }) {
  const style = win.document.documentElement.style;
  const before = style.scrollBehavior;
  style.scrollBehavior = 'auto';
  target.scrollIntoView({ block: 'start' });
  style.scrollBehavior = before;
}

/**
 * Lets the page settle as it loads. Each time it moves (the fonts have arrived, the page has
 * loaded), `remeasure` runs, for the scroll effects to find their places again. If the page was
 * opened at one of its sections, it jumps there now, and again after each move, until the visitor
 * scrolls for themselves. Returns a function that stops it.
 */
export function settleAtHash(win: HashWindow, remeasure: () => void): () => void {
  const target = hashTarget(win);
  let live = true;
  let held = target !== null;

  const release = () => {
    held = false;
    for (const type of VISITOR_SCROLLS) win.removeEventListener(type, release, true);
  };
  const moved = () => {
    if (!live) return;
    remeasure();
    if (held && target) jumpTo(win, target);
  };
  const loaded = () => {
    if (held) moved();
  };

  if (target) {
    for (const type of VISITOR_SCROLLS) win.addEventListener(type, release, { capture: true, passive: true });
    jumpTo(win, target);
    if (win.document.readyState !== 'complete') win.addEventListener('load', loaded, { once: true });
  }
  win.document.fonts?.ready.then(moved);

  return () => {
    live = false;
    release();
    win.removeEventListener('load', loaded);
  };
}
