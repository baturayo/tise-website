/**
 * The blog's posts. Each one lives in its own folder under sailing-blogs/, named by its slug, and
 * needs an entry here so the blog's front page and the other posts can link to it.
 */
/** The blog's name, wherever it is shown. */
export const blogName = 'TISE Sailing Academy & Notes';

export interface BlogPost {
  slug: string;
  title: string;
  /** when the sailing happened (ISO date), to put the newest first */
  date: string;
  /** the date as shown */
  when: string;
  /** when it went online (ISO date): for search engines */
  published: string;
  author: string;
  summary: string;
}

export const posts: BlogPost[] = [
  {
    slug: 'gibraltar-to-las-palmas',
    title: 'Gibraltar to Las Palmas',
    date: '2026-11-05',
    when: 'November 2026',
    published: '2026-11-26',
    author: 'Baturay Ofluoğlu',
    summary:
      'Nine days and about 830 miles down the coast of Morocco to the Canaries: a whale in the Strait, a broken halyard, a fuel stop in Mohammedia with no fuel, and a gale under the trysail. Told from the boat’s logbook, with the wet bits left in.',
  },
  {
    slug: 'sailing-101',
    title: 'Sailing 101',
    // the classroom's date, from its first slide
    date: '2017-11-01',
    when: 'November 2017',
    published: '2026-12-01',
    author: 'Serdar Bilgiç',
    summary:
      'The TISE classroom for beginners, made interactive: name the parts of a yacht, trim a sail, steer round the wind, measure a passage, read the buoys and decide who gives way. With a quiz at the end.',
  },
  {
    slug: 'gokova-2017',
    title: 'Round the Gulf of Gökova',
    // the first day of the week's plan, from the briefing
    date: '2017-08-12',
    when: 'August 2017',
    published: '2026-12-02',
    author: 'Serdar Bilgiç',
    summary:
      'A week of bays from Bodrum, from the crew’s briefing: step through the plan on the chart, slide through the afternoon wind, see who did what aboard, and anchor stern-to with a line ashore by the numbers.',
  },
  {
    slug: 'cyclades-2014',
    title: 'Sailing in the Cyclades',
    // the first day of the charter, from the briefing's cover
    date: '2014-04-26',
    when: 'April 2014',
    published: '2026-12-02',
    author: 'Serdar Bilgiç',
    summary:
      'A week’s charter from Athens into the northern Cyclades, from the crew’s briefing: the route day by day on a chart, the meltemi on the Beaufort scale, the harbours, and a packing checklist to tick off.',
  },
];
