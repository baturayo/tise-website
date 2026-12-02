import { StrictMode, type ReactNode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App';
import { BlogIndex } from './blog/index/BlogIndex';
import { Post } from './blog/post/Post';
import { Sailing101 } from './blog/sailing-101/Sailing101';
import { Gokova2017 } from './blog/gokova-2017/Gokova2017';
import { Cyclades } from './blog/cyclades-2014/Cyclades';

/**
 * The site's pages as built: each HTML file and its content, rendered to HTML at build time
 * (scripts/prerender.mjs) so that search engines and link previews that don't run JavaScript see
 * the whole page. In the browser React then renders the page as usual.
 */
const html = (page: ReactNode) => () => renderToString(<StrictMode>{page}</StrictMode>);

export const pages: { file: string; render: () => string }[] = [
  { file: 'index.html', render: html(<App />) },
  { file: 'sailing-blogs/index.html', render: html(<BlogIndex />) },
  { file: 'sailing-blogs/gibraltar-to-las-palmas/index.html', render: html(<Post />) },
  { file: 'sailing-blogs/sailing-101/index.html', render: html(<Sailing101 />) },
  { file: 'sailing-blogs/gokova-2017/index.html', render: html(<Gokova2017 />) },
  { file: 'sailing-blogs/cyclades-2014/index.html', render: html(<Cyclades />) },
];

const EMPTY_ROOT = '<div id="root"></div>';

/** Puts a page's rendered content into its empty root element. */
export function injectRoot(page: string, markup: string): string {
  const at = page.indexOf(EMPTY_ROOT);
  if (at < 0 || page.indexOf(EMPTY_ROOT, at + 1) >= 0) throw new Error(`expected exactly one ${EMPTY_ROOT}`);
  return `${page.slice(0, at)}<div id="root">${markup}</div>${page.slice(at + EMPTY_ROOT.length)}`;
}
