import { describe, expect, it } from 'vitest';
import { posts } from './blog/data/posts';
import { neighbours, newestFirst } from './blog/lib/posts';
import { purpose } from './data/club';
import { publicUrl } from './lib/paths';
import { injectRoot, pages } from './prerender';

describe('the pages, rendered at build time', () => {
  it('render without a browser, with their content in the HTML', () => {
    const headline: Record<string, string> = {
      'index.html': 'TISE',
      'sailing-blogs/index.html': 'Gibraltar to Las Palmas',
      'sailing-blogs/gibraltar-to-las-palmas/index.html': 'Day by day',
      'sailing-blogs/sailing-101/index.html': 'Points of sail',
      'sailing-blogs/gokova-2017/index.html': 'Stern-to, with a line ashore',
      'sailing-blogs/cyclades-2014/index.html': 'The plan, day by day',
    };
    for (const page of pages) {
      const html = page.render();
      expect(html, page.file).toContain(headline[page.file]);
      expect(html.length, page.file).toBeGreaterThan(5000);
    }
  });

  it('describe every diagram in words, not with an empty title', () => {
    // React renders a <title> made of text and values mixed (`at {angle}°`) empty, so a title must be one string
    for (const page of pages) {
      const html = page.render();
      expect(html.match(/<title[^>]*><\/title>/g), page.file).toBeNull();
    }
  });

  it('show the newest blog posts on the club’s landing page, linked', () => {
    const landing = pages.find((p) => p.file === 'index.html')!.render();
    for (const p of newestFirst(posts).slice(0, 3)) {
      expect(landing).toContain(`href="${publicUrl(`/sailing-blogs/${p.slug}/`)}"`);
      expect(landing).toContain(p.title);
    }
    expect(landing).toContain(`href="${publicUrl('/sailing-blogs/')}"`);
  });

  it('open with the club’s own welcome under its name', () => {
    const landing = pages.find((p) => p.file === 'index.html')!.render();
    const hero = landing.slice(landing.indexOf('id="hero-title"'), landing.indexOf('class="hero__actions"'));
    expect(hero).toContain(
      'Based in Brussels, Belgium, TISE Sailing Club brings together sailing enthusiasts of all experience levels, from complete beginners to seasoned sailors in a safe and friendly atmosphere. We share a passion for the sea, sailing, learning and friendship both on and off the water.',
    );
    expect(hero).not.toContain('Weekends on the Belgian and Dutch coast');
    expect(hero).not.toContain('hero__tag');
  });

  it('show the club’s vision and mission, which the menu links to in place of Founders', () => {
    const landing = pages.find((p) => p.file === 'index.html')!.render();
    expect(landing).toContain('id="vision"');
    expect(landing).toContain('Club Vision &amp; Mission');
    for (const line of [...purpose.vision, ...purpose.values, ...purpose.mission, ...purpose.activities.map((a) => a.label)]) {
      expect(landing).toContain(line);
    }
    const menu = landing.slice(landing.indexOf('<header class="nav'), landing.indexOf('</header>'));
    expect(menu).toContain('href="#vision"');
    expect(menu).not.toContain('href="#founders"');
    // the founders are still on the page, after the crew
    expect(landing.indexOf('id="crew"')).toBeLessThan(landing.indexOf('id="founders"'));
    expect(landing.indexOf('id="founders"')).toBeLessThan(landing.indexOf('id="vision"'));
  });

  it('leave Crew out of the menu and the footer: Who we are already leads to the same people', () => {
    const landing = pages.find((p) => p.file === 'index.html')!.render();
    const menu = landing.slice(landing.indexOf('<header class="nav'), landing.indexOf('</header>'));
    const footer = landing.slice(landing.indexOf('<footer'));
    for (const links of [menu, footer]) {
      expect(links).toContain('href="#about"');
      expect(links).not.toContain('href="#crew"');
    }
    // the crew list is still on the page, under Who we are
    expect(landing.indexOf('id="about"')).toBeLessThan(landing.indexOf('id="crew"'));
  });

  it('list the founding members in order, and remember only those who have died', () => {
    const landing = pages.find((p) => p.file === 'index.html')!.render();
    const block = landing.slice(landing.indexOf('id="founders"'), landing.indexOf('id="vision"'));
    expect(block).toContain('>Founding members</h3>');
    const at = ['Aydın Erol', 'Ahmet Karaman', 'Yılmaz Özcan', 'Gürol Aydemir'].map((n) => block.indexOf(`class="founder__name">${n}<`));
    expect(at.every((i) => i > 0), at.join()).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    // half-mast and "In memory" for Aydın and Ahmet only
    expect(block.match(/card__hoist--half/g)).toHaveLength(2);
    expect(block.match(/>In memory</g)).toHaveLength(2);
  });

  it('leave other posts’ authors off the Sailing 101 page', () => {
    const page = pages.find((p) => p.file === 'sailing-blogs/sailing-101/index.html')!.render();
    expect(page).toContain('Gibraltar to Las Palmas');
    expect(page).not.toContain('Ofluoğlu');
  });

  for (const post of posts.filter((p) => !p.author.includes('Ofluoğlu'))) {
    it(`leave other posts’ authors off ${post.title}, and show the posts either side`, () => {
      const page = pages.find((p) => p.file === `sailing-blogs/${post.slug}/index.html`)!.render();
      const { newer, older } = neighbours(posts, post.slug);
      for (const next of [newer, older]) if (next) expect(page).toContain(next.title);
      expect(page).not.toContain('Ofluoğlu');
    });
  }

  it('leave the crew list and the crew count off the Gökova post’s facts', () => {
    const page = pages.find((p) => p.file === 'sailing-blogs/gokova-2017/index.html')!.render();
    expect(page).not.toMatch(/<dt>Crew<\/dt>/);
    expect(page).toContain('Seven jobs, two to a job. Pick a name.');
  });

  it('call the blog TISE Sailing Academy & Notes, in the menus and on its pages', () => {
    const name = 'TISE Sailing Academy &amp; Notes';
    const render = (file: string) => pages.find((p) => p.file === file)!.render();
    const landing = render('index.html');
    const menu = landing.slice(landing.indexOf('<header class="nav'), landing.indexOf('</header>'));
    const footer = landing.slice(landing.indexOf('<footer'));
    const logbook = landing.slice(landing.indexOf('id="blog"'), landing.indexOf('<footer'));
    for (const part of [menu, footer, logbook]) expect(part).toContain(name);
    expect(render('sailing-blogs/index.html')).toMatch(new RegExp(`<h1[^>]*>${name}</h1>`));
    for (const page of pages) {
      const html = page.render();
      expect(html, page.file).not.toMatch(/sailing blog\b|>Blog</i);
    }
  });

  it('include every post on the blog', () => {
    for (const p of posts) expect(pages.map((page) => page.file)).toContain(`sailing-blogs/${p.slug}/index.html`);
  });
});

describe('injectRoot', () => {
  it('puts the rendered content into the empty root', () => {
    expect(injectRoot('<body><div id="root"></div></body>', '<h1>Hi</h1>')).toBe('<body><div id="root"><h1>Hi</h1></div></body>');
  });

  it('refuses a page without exactly one empty root', () => {
    expect(() => injectRoot('<body></body>', 'x')).toThrow();
    expect(() => injectRoot('<div id="root"></div><div id="root"></div>', 'x')).toThrow();
  });
});
