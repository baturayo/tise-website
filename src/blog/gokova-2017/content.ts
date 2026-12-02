/**
 * The words and numbers of the Gökova post, from Serdar Bilgiç's briefing for a TISE week in the
 * Gulf of Gökova, 12–19 August 2017: fifty slides in Turkish, translated here. It is the plan as
 * briefed before the boat left Bodrum, not a log of the week.
 */
import { dms } from './gokova';

/* ---------- the places ---------- */

export type PlaceId =
  | 'milta'
  | 'buyuk-cati'
  | 'kucuk-cati'
  | 'yediadalar'
  | 'longoz'
  | 'degirmenbuku'
  | 'ilgin'
  | 'karaada'
  | 'orak'
  | 'kargicik'
  | 'alakisla';

export interface Place {
  id: PlaceId;
  name: string;
  /** a shorter name for the charts */
  short?: string;
  lat: number;
  lon: number;
  /** from the briefing's list of coordinates, or placed by hand from the charts in it */
  from: 'briefing' | 'approximate';
  /** which side of its mark the name is written */
  side: 'left' | 'right' | 'above' | 'below';
}

// Değirmenbükü is drawn in the middle of its three coves, each listed in the briefing
const ingiliz = { lat: dms(36, 55, 19), lon: dms(28, 9, 25) };
const hirsiz = { lat: dms(36, 55, 24), lon: dms(28, 9, 33) };
const okluk = { lat: dms(36, 55, 6), lon: dms(28, 10, 9) };

export const places: Record<PlaceId, Place> = {
  milta: { id: 'milta', name: 'Milta Marina, Bodrum', short: 'Bodrum', lat: 37.0336, lon: 27.4247, from: 'approximate', side: 'right' },
  'buyuk-cati': { id: 'buyuk-cati', name: 'Büyük Çatı', lat: dms(36, 47, 34.09), lon: dms(28, 0, 54.09), from: 'briefing', side: 'left' },
  'kucuk-cati': { id: 'kucuk-cati', name: 'Küçük Çatı', lat: dms(36, 47, 29), lon: dms(28, 1, 20), from: 'briefing', side: 'right' },
  yediadalar: { id: 'yediadalar', name: 'Yediadalar', lat: dms(36, 52, 32), lon: dms(28, 1, 56), from: 'briefing', side: 'left' },
  longoz: { id: 'longoz', name: 'Löngöz', lat: dms(36, 56, 3), lon: dms(28, 5, 54), from: 'briefing', side: 'above' },
  degirmenbuku: {
    id: 'degirmenbuku',
    name: 'Değirmenbükü',
    lat: (ingiliz.lat + hirsiz.lat + okluk.lat) / 3,
    lon: (ingiliz.lon + hirsiz.lon + okluk.lon) / 3,
    from: 'briefing',
    side: 'below',
  },
  ilgin: { id: 'ilgin', name: 'Ilgın Koyu', lat: 37.008, lon: 27.75, from: 'approximate', side: 'above' },
  karaada: { id: 'karaada', name: 'Karaada', lat: 36.982, lon: 27.455, from: 'approximate', side: 'below' },
  orak: { id: 'orak', name: 'Orak Adası', lat: 36.995, lon: 27.6, from: 'approximate', side: 'below' },
  kargicik: { id: 'kargicik', name: 'Kargıcık', lat: 37.006, lon: 27.575, from: 'approximate', side: 'above' },
  alakisla: { id: 'alakisla', name: 'Alakışla', lat: 37.006, lon: 27.645, from: 'approximate', side: 'above' },
};

/** What the briefing says about the bays, by the place they belong to. */
export const bayNotes: Partial<Record<PlaceId, { title: string; text: string }[]>> = {
  'buyuk-cati': [
    {
      title: 'Çatı',
      text: 'A fine bay to anchor in, on the south side of Gökova, but small: in high season you won’t get to choose your spot. You can anchor in 8–10 metres in Büyük Çatı.',
    },
  ],
  'kucuk-cati': [
    {
      title: 'Küçük Çatı',
      text: 'On the east side of Çatı. In the 30 metres between the rock you can see at its entrance and the shore there are a lot of rocks: take great care.',
    },
  ],
  yediadalar: [
    {
      title: 'Yediadalar',
      text: 'One of the most sheltered and beautiful anchorages in Gökova: Çamaltı, Bekar, Karağaç Limanı, Uzun Liman, Babuş Bükü, Küfre and Göllü Ada, joined by footpaths, among four islands. Küfre is the most visited, with a buffet-style restaurant on the beach. The safest place to stay, with room to anchor, is Uzun Liman: 8–10 metres, on sand.',
    },
    {
      title: 'Bekar',
      text: 'A pool about 150 metres across, room for four or five medium-sized boats: 7 metres at the mouth, 5 in the entrance, 3 inside and less towards the head. Anchor on sand well off the shore and take a long line ashore. Boats lie every which way, depending on the wind.',
    },
  ],
  longoz: [{ title: 'Löngöz', text: 'Not very big, and shallower towards the head. The nights are magnificent.' }],
  degirmenbuku: [{ title: 'Değirmenbükü', text: 'Three coves: Hırsız, İngiliz Limanı and Okluk. Okluk has a restaurant and a shop.' }],
  kargicik: [
    {
      title: 'Kargıcık',
      text: 'Also called Pabuç: sheltered from the north, with Orak Adası and the islet of Kıstak just outside. Deep, 9–20 metres, on sand and weed, so anchor with care.',
    },
  ],
};

/* ---------- the plan ---------- */

export interface Day {
  n: number;
  /** ISO date */
  date: string;
  weekday: string;
  from: PlaceId;
  to: PlaceId;
  /** the night's bay as the briefing names it, when it gives a choice */
  toName?: string;
  /** planned miles, from the briefing */
  miles: number;
  plan: string;
  /** shelter or other bays the briefing names for the day */
  others?: PlaceId[];
  /** the line on the chart, between the two stops: drawn to show the order, not a track */
  via: [number, number][];
}

export const days: Day[] = [
  {
    n: 1,
    date: '2017-08-12',
    weekday: 'Saturday',
    from: 'milta',
    to: 'buyuk-cati',
    miles: 35,
    plan: 'The longest day: across to the south side of the gulf. Shelter on the way if needed: Karaada, Orak Adası or Kargıcık. If the start is late, the first night is at anchor off Orak Adası, and Çatı on Sunday morning.',
    others: ['karaada', 'orak', 'kargicik'],
    via: [
      [37.004, 27.432],
      [36.972, 27.52],
      [36.87, 27.85],
    ],
  },
  {
    n: 2,
    date: '2017-08-13',
    weekday: 'Sunday',
    from: 'buyuk-cati',
    to: 'kucuk-cati',
    toName: 'Küçük Çatı or Balıkaşıran',
    miles: 20,
    plan: 'Sail north into the gulf and come back to Çatı. Balıkaşıran, also called Gökçeler, is ringed by pines, but its entrance and inner coves are shallow and it is open to the meltem: a place for the day, not the night.',
    via: [
      [36.812, 28.0],
      [36.872, 27.975],
      [36.915, 27.94],
      [36.89, 27.915],
      [36.83, 27.975],
    ],
  },
  {
    n: 3,
    date: '2017-08-14',
    weekday: 'Monday',
    from: 'kucuk-cati',
    to: 'yediadalar',
    miles: 20,
    plan: 'North along the coast to Yediadalar, for the night in Bekar or Küfre.',
    via: [
      [36.812, 28.0],
      [36.855, 27.99],
    ],
  },
  {
    n: 4,
    date: '2017-08-15',
    weekday: 'Tuesday',
    from: 'yediadalar',
    to: 'longoz',
    miles: 15,
    plan: 'Sail north-east, leaving Tuzla bay to starboard. There is a bar and restaurant at Löngöz.',
    via: [
      [36.902, 28.008],
      [36.948, 28.032],
    ],
  },
  {
    n: 5,
    date: '2017-08-16',
    weekday: 'Wednesday',
    from: 'longoz',
    to: 'degirmenbuku',
    miles: 15,
    plan: 'East to Değirmenbükü and its three coves: Hırsız, İngiliz Limanı and Okluk.',
    via: [
      [36.945, 28.125],
      [36.9393, 28.1543],
      [36.9311, 28.1622],
    ],
  },
  {
    n: 6,
    date: '2017-08-17',
    weekday: 'Thursday',
    from: 'degirmenbuku',
    to: 'ilgin',
    miles: 25,
    plan: 'Back west across the gulf to its north shore. Or Alakışla, 20 miles, or Orak Adası, 35.',
    others: ['alakisla', 'orak'],
    via: [
      [36.9311, 28.1622],
      [36.9393, 28.1543],
      [36.948, 28.12],
      [36.985, 27.95],
    ],
  },
  {
    n: 7,
    date: '2017-08-18',
    weekday: 'Friday',
    from: 'ilgin',
    to: 'milta',
    miles: 20,
    plan: 'Home to Bodrum, or a last night off Orak Adası or Karaada. Better to be back in the marina on Friday night.',
    others: ['orak', 'karaada'],
    via: [
      [36.99, 27.7],
      [36.97, 27.635],
      [36.963, 27.555],
      [36.972, 27.495],
      [37.004, 27.432],
    ],
  },
];

/* ---------- miles between places, from the briefing's table ---------- */

export const milePlaces = ['Bodrum', 'Orak Adası', 'Çökertme', 'Gökova', 'Karacasöğüt', 'İngiliz Limanı', 'Yedi Adalar', 'Çatı', 'Körmen', 'Knidos'];

/** Row i: nautical miles from place i to places 0 … i−1. */
export const mileRows: number[][] = [
  [],
  [10],
  [20, 10],
  [45, 35, 25],
  [40, 30, 20, 10],
  [38, 28, 20, 12, 5],
  [32, 22, 15, 21, 13, 12],
  [33, 22, 17, 25, 18, 17, 8],
  [18, 12, 15, 40, 32, 31, 20, 22],
  [21, 22, 30, 53, 45, 45, 28, 36, 15],
];

/* ---------- the Gökova day ---------- */

export interface DayPhase {
  /** minutes after midnight */
  from: number;
  name: string;
  text: string;
  /** whether the afternoon wind is blowing */
  wind: 'none' | 'starting' | 'up' | 'dying';
}

export const dayPhases: DayPhase[] = [
  { from: 6 * 60, name: 'Morning', text: 'The sun is up at about six. After breakfast, cast off. The afternoon wind hasn’t started yet.', wind: 'none' },
  { from: 12 * 60, name: 'Noon', text: 'The wind starts around noon. Somewhere along the way, a stop for a swim.', wind: 'starting' },
  { from: 14 * 60, name: 'Afternoon', text: 'The wind builds to Force 4–5, generally from the west, north-west or south-west. In to the night’s bay by late afternoon.', wind: 'up' },
  { from: 18 * 60, name: 'Evening', text: 'The wind dies away in the evening.', wind: 'dying' },
  { from: 20 * 60 + 30, name: 'Night', text: 'The sun sets at about half past eight. The nights are cool.', wind: 'none' },
];

/* ---------- who does what ---------- */

export const crew = ['Ahmet', 'Ceren', 'Kerem', 'Serdar', 'Şebnem'] as const;
export type CrewName = (typeof crew)[number];

export interface Job {
  key: string;
  name: string;
  /** the Turkish name, as on board */
  tr: string;
  text: string;
  crew: CrewName[];
}

/** The jobs on the 2017 boat, and who had them. */
export const jobs: Job[] = [
  {
    key: 'anchor',
    name: 'Anchor',
    tr: 'demirci',
    text: 'Lets go and weighs the anchor, and works the windlass. Once anchored, checks regularly that it isn’t dragging, and takes bearings to check the position.',
    crew: ['Şebnem', 'Kerem'],
  },
  {
    key: 'lines',
    name: 'Lines',
    tr: 'cımacı',
    text: 'Takes and lets go the lines when coming alongside, mooring and leaving; picks up and drops the lazy line with the boathook; has the lines ready before mooring.',
    crew: ['Ahmet', 'Ceren'],
  },
  {
    key: 'stern',
    name: 'Stern lines',
    tr: 'koltuk halatçısı',
    text: 'Gets the stern lines ready and makes them fast when mooring stern-to. With the stern tied to the shore, goes ashore by dinghy or swimming and ties the line round a tree or a bollard with a bowline.',
    crew: ['Ahmet', 'Kerem'],
  },
  {
    key: 'fenders',
    name: 'Fenders',
    tr: 'usturmaça',
    text: 'Gets the fenders ready and ties them on before coming alongside.',
    crew: ['Şebnem', 'Ceren'],
  },
  {
    key: 'nav',
    name: 'Chart, weather and radio',
    tr: 'haritacı, hava tahminci, telsizci',
    text: 'Tells the crew the position, the depth and the rest from the GPS and the chart. Before sailing, gathers the forecast: wind direction and strength, temperature, and how they change through the day. Works the VHF.',
    crew: ['Ceren', 'Şebnem'],
  },
  {
    key: 'power',
    name: 'Batteries, fuel and water',
    tr: 'akü, yakıt, kullanma suyu',
    text: 'Checks them every day and says what is needed. Checks the electrical fuses.',
    crew: ['Ahmet', 'Serdar'],
  },
  {
    key: 'first-aid',
    name: 'First aid',
    tr: 'ilk yardım',
    text: 'First to help in an emergency. Checks the first-aid kit, and knows where it is.',
    crew: ['Şebnem', 'Serdar'],
  },
];

/** The rest of the briefing's list of jobs, for whoever is nearest. */
export const otherJobs: { name: string; text: string }[] = [
  { name: 'Rigging and gear', text: 'Checks the halyards, winches, clutches, blocks and the rest.' },
  { name: 'Galley and stores', text: 'Keeps track of food, drink and ice, and what to buy. Checks the galley gas is off.' },
  { name: 'Heads', text: 'Shows the crew how to use the toilets, and reminds them that nothing solid goes in. Before mooring or stopping, checks the holding-tank valve is closed.' },
];

/* ---------- living aboard ---------- */

export const packing: { title: string; items: string[] }[] = [
  {
    title: 'In your bag',
    items: [
      'Sunglasses on a strap, a hat, gloves and sun cream',
      'Non-slip shoes, for going ashore',
      'Mosquito and insect repellent',
      'Medicine for seasickness, and anything else you need',
      'A power bank and a charger for your phone',
      'A soft bag that folds flat, as light as possible',
    ],
  },
  {
    title: 'For the boat',
    items: [
      'A shopping list, and a place for everything on it',
      'Drinking water and block ice: the two that matter most',
      'Pots and pans are aboard, for any meal',
      'A spare towel for the cabin floor, so nobody slips',
    ],
  },
];

export const safety: { title: string; text: string }[] = [
  {
    title: 'Before you sail',
    text: 'Know where the life jackets and fire extinguishers are, and how to use them. Put everything away below and on deck, close the lockers, and turn the gas right off when it isn’t in use.',
  },
  {
    title: 'Under way',
    text: 'Children wear life jackets. Never jump off a moving boat. Know where to hold on and where the boom swings. Sit in the cockpit or below; to go forward, crouch and hold the guardrails.',
  },
  {
    title: 'On deck',
    text: 'Keep lines coiled and tidy, and wear gloves to work them. Caught fingers and hair, at the winches and cleats, are the most common accidents.',
  },
  {
    title: 'In the bay',
    text: 'Don’t jump into the sea until the boat has stopped and is tied up.',
  },
  {
    title: 'Man overboard',
    text: 'In the water: stay calm, save your strength, make yourself seen. On board: one person keeps them in sight and points, all the time. Nobody jumps in after them; follow the skipper’s orders.',
  },
  {
    title: 'Water and power',
    text: 'Galley and shower drains often go straight into the sea, so wash up and shampoo at least 3 miles offshore. The batteries are best at 12.8 V; don’t let them fall below 11.6 V.',
  },
];

/* ---------- words aboard ---------- */

export interface Question {
  q: string;
  options: string[];
  /** index of the right option */
  answer: number;
  why: string;
}

/** From the briefing’s page of words, “azıcık da denizcilik”: a little seamanship. */
export const questions: Question[] = [
  {
    q: 'Sancak is…',
    options: ['Starboard, the green side', 'Port, the red side', 'The bow'],
    answer: 0,
    why: 'Sancak is starboard, the right-hand side facing forward, with the green light.',
  },
  {
    q: 'On board, iskele is…',
    options: ['The anchor windlass', 'Port, the red side', 'Starboard, the green side'],
    answer: 1,
    why: 'Iskele is port, with the red light. Ashore the same word means a jetty: iskeleye yanaşmak is to come alongside one.',
  },
  {
    q: 'Vira demir!',
    options: ['Let go the anchor', 'Up anchor', 'Ease the sheet'],
    answer: 1,
    why: 'Vira demir: weigh anchor, with the ırgat, the windlass.',
  },
  {
    q: 'An usturmaça is…',
    options: ['A fender', 'A boathook', 'A mooring line'],
    answer: 0,
    why: 'Usturmaça: the fenders that stop the boat rubbing. The boathook is a kanca or kakıç, and the mooring lines koltuk or palamar.',
  },
  {
    q: 'Kıçtan kara means…',
    options: ['Moored bow to the shore', 'Moored stern to the shore', 'Alongside a jetty'],
    answer: 1,
    why: 'Kıç is the stern and kara the land: moored stern-to. Bow to the shore is baştan kara, and coming alongside, aborda.',
  },
  {
    q: 'A tonoz is…',
    options: ['A fixed mooring in a harbour, picked up with a lazy line', 'The anchor chain', 'The line taken ashore'],
    answer: 0,
    why: 'In marinas and harbours the boat is held at the bow by a tonoz, a fixed mooring, picked up with a lazy line and the boathook.',
  },
  {
    q: 'The main halyard is a mandar. What is an iskota?',
    options: ['A halyard too', 'A sheet, which trims a sail', 'A stern line'],
    answer: 1,
    why: 'Mandar raises and lowers a sail; iskota, the sheet, sets its angle. And sailors don’t call any of them ip, rope.',
  },
  {
    q: 'Camadan vurmak is…',
    options: ['To anchor', 'To tack', 'To reef the mainsail'],
    answer: 2,
    why: 'Camadan is a reef: making the mainsail smaller for a strong wind.',
  },
  {
    q: 'İzbarço is…',
    options: ['A bowline', 'A cleat hitch', 'A reef knot'],
    answer: 0,
    why: 'The izbarço, the bowline, ties the stern line ashore. The other knot the briefing asks for is the volta, the cleat hitch.',
  },
];

/** The briefing’s last slide. */
export const farewell = {
  tr: ['Rüzgarımız yanımızda, yelkenimiz neta,', 'yolumuz açık olsun', 've keyfimiz bol olsun…', 'haydi vira demir'],
  en: 'May the wind be with us and our sails clear, may our way be open and our spirits high. Come on: up anchor.',
};
