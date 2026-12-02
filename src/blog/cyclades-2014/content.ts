/**
 * The words of the Sailing in the Cyclades post, from Serdar Bilgiç's briefing for a week's charter
 * from Athens, 26 April to 3 May 2014. Harbour notes are as the briefing had them in 2014, not
 * current pilotage; the crew are named by first name only.
 */

export const crew = ['Melih', 'Aydın', 'Serdar', 'Ahmet'];

/** The boat, as the briefing's spec sheet gives her. */
export const boat: { label: string; value: string }[] = [
  { label: 'Length overall', value: '15.38 m (50′5″)' },
  { label: 'Hull length', value: '14.98 m (49′1″)' },
  { label: 'Beam', value: '4.69 m (15′4″)' },
  { label: 'Draught', value: '2.28 m (7′5″), standard keel' },
  { label: 'Light displacement', value: '13,900 kg' },
  { label: 'Sail area', value: '114 m², standard' },
  { label: 'Engine', value: 'Yanmar, 75 hp (55 kW)' },
  { label: 'Fuel', value: '240 litres' },
  { label: 'Water', value: '615 litres' },
  { label: 'Cabins', value: 'three, four or five, by layout' },
  { label: 'CE category', value: 'A for 13, B for 14, C for 16 people' },
];

/** The briefing's one-week routes from Athens and back, with the miles each day. */
export interface SampleRoute {
  name: string;
  source: string;
  days: { port: string; miles: number }[];
  /** for the plan: it stops at Paros */
  partial?: boolean;
}

export const sampleRoutes: SampleRoute[] = [
  {
    name: 'The plan',
    source: 'Serdar’s intended route, four days',
    partial: true,
    days: [
      { port: 'Kea', miles: 38.7 },
      { port: 'Finikas, Syros', miles: 34.3 },
      { port: 'Mykonos', miles: 24.9 },
      { port: 'Paroikia, Paros', miles: 28.6 },
    ],
  },
  {
    name: 'Route No1',
    source: 'a charter company’s sample week',
    days: [
      { port: 'Kea', miles: 40 },
      { port: 'Finikas, Syros', miles: 32 },
      { port: 'Mykonos', miles: 25 },
      { port: 'Paroikia, Paros', miles: 23 },
      { port: 'Merichas, Kythnos', miles: 46 },
      { port: 'Alimos', miles: 45 },
    ],
  },
  {
    name: 'Route A',
    source: 'from sailingissues.com',
    days: [
      { port: 'Sounion', miles: 22 },
      { port: 'Merichas, Kythnos', miles: 23 },
      { port: 'Loutra, Kythnos', miles: 20 },
      { port: 'Finikas, Syros', miles: 20 },
      { port: 'Kea', miles: 35 },
      { port: 'Alimos', miles: 36 },
    ],
  },
  {
    name: 'Route B',
    source: 'from sailingissues.com',
    days: [
      { port: 'Merichas, Kythnos', miles: 44 },
      { port: 'Ermoupolis, Syros', miles: 50 },
      { port: 'Mykonos, Delos', miles: 27 },
      { port: 'Kea', miles: 60 },
      { port: 'Sounion', miles: 15 },
      { port: 'Alimos', miles: 22 },
    ],
  },
];

/** The harbours on the plan, from the briefing's island pages. */
export const harbours: { island: string; place: string; notes: string[] }[] = [
  {
    island: 'Kea',
    place: 'Korissia and Vourkari',
    notes: [
      'Korissia, also called Livadia, is where the ferry docks: a long sandy beach, a supermarket, restaurants and cafés.',
      'The only decent quayside is at Vourkari, in the bay of Agios Nikolaos, and it is often busy with boats in high season. Quayside tavernas cater for visiting boats.',
      'The Hora is 2 miles up the hill. Above Korissia are the ruins of an ancient acropolis; the Kouros of Kea, now in the National Museum in Athens, was found there.',
    ],
  },
  {
    island: 'Syros',
    place: 'Finikas',
    notes: [
      'A small marina on the south-west of the island, and a favourite yacht stop, with many quiet day anchorages within an hour’s sail.',
      'Fuel, water, power, toilets and showers, a chandler, a supermarket, taxis, buses and a bank.',
      'Ermoupolis, the capital of the Cyclades, has the same, except toilets and showers. In its ferry port the wash is a problem: moor well off the town quay.',
    ],
  },
  {
    island: 'Mykonos',
    place: 'Tourlos and the south coast',
    notes: [
      'In 2014 yachts could no longer tie up in the old harbour. The new marina at Tourlos, north of the town, was still under construction and usually overcrowded, with fuel by mini tanker and no water yet.',
      'The best shelter for yachts is on the south coast: Ornos, Paradise bay and Elia beach. Ornos is well protected from the north wind.',
      'Sail to Rinia through the strait between Rinia and Delos, for the view of Delos, and anchor in a sheltered cove in the south of Rinia for a swim.',
    ],
  },
];

/** The meltemi month by month, as the briefing describes it. Forces on the Beaufort scale. */
export interface MeltemiMonth {
  month: string;
  short: string;
  text: string;
  /** ranges of force on the Beaufort scale, each with when it blows that hard */
  bands: { from: number; to: number; when: string }[];
}

export const meltemiMonths: MeltemiMonth[] = [
  {
    month: 'April',
    short: 'Apr',
    text: 'Not the meltemi’s season. In spring and autumn you may meet winds from the south and south-west instead.',
    bands: [],
  },
  { month: 'May', short: 'May', text: 'The meltemi sometimes blows in May.', bands: [] },
  {
    month: 'June',
    short: 'Jun',
    text: 'The meltemi begins, fitfully, at about force 3 to 4, and there may be wind from other directions.',
    bands: [{ from: 3, to: 4, when: 'usually' }],
  },
  {
    month: 'July',
    short: 'Jul',
    text: 'At its strongest: force 5 to 6, and on occasion 7 to 8.',
    bands: [
      { from: 5, to: 6, when: 'usually' },
      { from: 7, to: 8, when: 'on occasion' },
    ],
  },
  {
    month: 'August',
    short: 'Aug',
    text: 'At its strongest: force 5 to 6, and on occasion 7 to 8.',
    bands: [
      { from: 5, to: 6, when: 'usually' },
      { from: 7, to: 8, when: 'on occasion' },
    ],
  },
  {
    month: 'September',
    short: 'Sep',
    text: 'Still at its strongest early in the month. By late September it is down to about force 3 to 4, and dying.',
    bands: [
      { from: 5, to: 6, when: 'early in the month' },
      { from: 3, to: 4, when: 'late in the month' },
    ],
  },
  { month: 'October', short: 'Oct', text: 'It dies away during October, though it sometimes still blows.', bands: [] },
];

/** The Beaufort scale, as the briefing's table gives it: the wind in knots and km/h, and the sea. */
export const beaufort: { force: number; name: string; knots: string; kmh: string; sea: string }[] = [
  { force: 0, name: 'Calm', knots: 'under 1', kmh: 'under 1', sea: 'Flat.' },
  { force: 1, name: 'Light air', knots: '1–2', kmh: '1–5', sea: 'Ripples without crests.' },
  { force: 2, name: 'Light breeze', knots: '3–6', kmh: '6–11', sea: 'Small wavelets. Crests of glassy appearance, not breaking.' },
  { force: 3, name: 'Gentle breeze', knots: '7–10', kmh: '12–19', sea: 'Large wavelets. Crests begin to break; scattered whitecaps.' },
  {
    force: 4,
    name: 'Moderate breeze',
    knots: '11–15',
    kmh: '20–28',
    sea: 'Small waves with breaking crests. Fairly frequent white horses.',
  },
  {
    force: 5,
    name: 'Fresh breeze',
    knots: '16–20',
    kmh: '29–38',
    sea: 'Moderate waves of some length. Many white horses, and a little spray.',
  },
  {
    force: 6,
    name: 'Strong breeze',
    knots: '21–26',
    kmh: '39–49',
    sea: 'Long waves begin to form. White foam crests are very frequent, with some airborne spray.',
  },
  {
    force: 7,
    name: 'Near gale',
    knots: '27–33',
    kmh: '50–61',
    sea: 'The sea heaps up. Foam from breaking waves is blown into streaks along the wind, with moderate amounts of spray.',
  },
  {
    force: 8,
    name: 'Gale',
    knots: '34–40',
    kmh: '62–74',
    sea: 'Moderately high waves, their crests breaking into spindrift. Well-marked streaks of foam, and considerable spray.',
  },
  {
    force: 9,
    name: 'Strong gale',
    knots: '41–47',
    kmh: '75–88',
    sea: 'High waves whose crests sometimes roll over. Dense foam along the wind; spray may begin to reduce visibility.',
  },
  {
    force: 10,
    name: 'Storm',
    knots: '48–55',
    kmh: '89–102',
    sea: 'Very high waves with overhanging crests. The sea looks white with foam, waves tumble with heavy impact, and spray reduces visibility.',
  },
  {
    force: 11,
    name: 'Violent storm',
    knots: '56–63',
    kmh: '103–117',
    sea: 'Exceptionally high waves. Large patches of foam cover much of the sea, and spray severely reduces visibility.',
  },
  {
    force: 12,
    name: 'Hurricane',
    knots: '64 or more',
    kmh: '118 or more',
    sea: 'Huge waves. The sea is completely white with foam and spray, and the air full of driving spray.',
  },
];

/** The briefing's checklist before a sailing trip. */
export const checklist: { group: string; items: string[] }[] = [
  {
    group: 'Basics',
    items: [
      'Passports',
      'Insurance papers',
      'ATM/credit cards',
      'Cash',
      'Trip plan',
      'Charts',
      'Log book',
      'Hand-bearing compass',
      'Mobile phones & chargers',
      'Batteries (as needed)',
      'Sleeping bags (as needed)',
    ],
  },
  { group: 'Toys', items: ['Dive mask', 'Snorkel', 'Camera', 'Reading materials'] },
  {
    group: 'Comfort',
    items: [
      'Sunscreen',
      'Kleenex',
      'Hand cream',
      'Chapstick',
      'Insect-bite relief',
      'Ibuprofen',
      'Acetaminophen',
      'Gelusil',
      'Tampons',
      'Metamucil',
      'Burn ointment',
      'Cortisone ointment',
      'Antifungal ointment',
      'Calamine lotion',
      'Vitamins',
      'Matches',
    ],
  },
  {
    group: 'Clothing',
    items: [
      'Sunglasses',
      'Hats',
      'Hat keepers',
      'Glasses straps',
      'Sailing gloves',
      'Anchoring gloves',
      'Boat shoes',
      'Dinghy-landing shoes',
      'Swimsuits',
      'Wet suits and gloves',
      'Towels',
      'Rain gear',
      'Cold-weather clothing, jackets (as needed)',
      'Foul-weather gear',
      'Warm-weather clothing (as needed)',
      'Daily-wear clothes',
      'Dress clothes',
    ],
  },
  {
    group: 'Safety equipment',
    items: [
      'Rigging knives (1 per crew member)',
      'Mirror for signalling',
      'Lifesling and tackle',
      'Heaving line',
      'Type III life vests with whistles (3)',
      'Inflatable life jackets with integral harnesses (2)',
      'Safety harnesses (2)',
      'Harness tethers',
      'Jacklines (1)',
      'Radar reflector',
      'Strobes for life jackets (2)',
      'Portable VHF radio',
      'Short-wave radio receiver',
      'Handheld spotlight, charged, and chargers',
      'Hands-free walkie-talkies',
    ],
  },
  {
    group: 'On the charter boat? Check',
    items: ['Tool kit', 'First aid kit', 'Navigation kit', 'Cooking kit', 'Food and drinks: the supply list'],
  },
];

export interface Question {
  q: string;
  options: string[];
  /** index of the right option */
  answer: number;
  why: string;
}

/** What the briefing teaches, as questions. */
export const questions: Question[] = [
  {
    q: 'Where does the name Cyclades come from?',
    options: ['The islands form a circle round Delos', 'The round white houses', 'The winds that circle the Aegean'],
    answer: 0,
    why: 'The circular islands: they form a circle round the sacred island of Delos. In the myth, Poseidon, furious with the Cyclades nymphs, turned them into islands.',
  },
  {
    q: 'In the northern Cyclades, which way does the meltemi blow from?',
    options: ['North-east', 'North', 'North-west'],
    answer: 0,
    why: 'From the north-east round Kea, Syros, Tinos, Andros and Mykonos; from the north in the middle Cyclades, round Paros, Naxos and Kythnos; and from the north-west in the south.',
  },
  {
    q: 'When in the day is the meltemi usually strongest?',
    options: ['In the morning', 'In the afternoon', 'At night'],
    answer: 1,
    why: 'In the afternoon. It often dies down at night, but sometimes blows for days without a break.',
  },
  {
    q: 'How long will a meltemi blow?',
    options: ['A day, then it stops', 'Always three days', 'There is no way of knowing'],
    answer: 2,
    why: 'It may blow for one to three days, or sometimes for two weeks at a time, and it can start in clear weather without warning.',
  },
  {
    q: 'On Mykonos, where is the best shelter for a yacht?',
    options: ['The old harbour', 'The south coast', 'The north coast'],
    answer: 1,
    why: 'The south coast: Ornos, Paradise bay and Elia beach. Ornos is well protected from the north wind.',
  },
  {
    q: 'Why does the briefing mention Poros as a base?',
    options: ['It is nearer Mykonos', 'You needn’t beat back against the meltemi', 'The meltemi doesn’t blow there'],
    answer: 1,
    why: 'Coming back from the Cyclades to an Athens marina means beating against the prevailing wind. Back to Poros can be an easier reach, with Hydra and the Argolic Gulf for shelter.',
  },
];
