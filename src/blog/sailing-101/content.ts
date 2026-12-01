/**
 * The words of the Sailing 101 post, from Serdar Bilgiç's TISE classroom slides and their speaker
 * notes. A club classroom, not a licence course; for the rules, the current COLREGs and local
 * regulations apply.
 */

export type PartKey = 'bow' | 'stern' | 'mast' | 'boom' | 'mainsail' | 'jib' | 'keel' | 'rudder' | 'halyard' | 'sheet' | 'winch';

export const parts: { key: PartKey; name: string; text: string }[] = [
  { key: 'bow', name: 'Bow', text: 'The front of the boat.' },
  { key: 'stern', name: 'Stern', text: 'The back of the boat.' },
  { key: 'mast', name: 'Mast', text: 'The tall spar that holds up the sails. With the boom, it supports and controls the mainsail.' },
  { key: 'boom', name: 'Boom', text: 'The spar along the bottom of the mainsail. It swings across the boat when you tack or gybe, so keep your head clear of it.' },
  { key: 'mainsail', name: 'Mainsail', text: 'The main sail, behind the mast.' },
  { key: 'jib', name: 'Jib', text: 'The forward sail, in front of the mast.' },
  { key: 'keel', name: 'Keel', text: 'Under the hull, it resists the sideways push of the wind. On a ballasted yacht its weight also keeps her upright.' },
  { key: 'rudder', name: 'Rudder', text: 'Steers the boat, turned by the wheel or the tiller.' },
  { key: 'halyard', name: 'Halyard', text: 'The line that raises or lowers a sail.' },
  { key: 'sheet', name: 'Sheet', text: 'The line that adjusts a sail’s angle to the wind. Each sail has its own: the mainsheet and the jib sheets.' },
  { key: 'winch', name: 'Winch', text: 'A drum that gives you the power to pull a loaded line. Follow the skipper, use the correct winch and wrap the line the right way round.' },
];

export interface Question {
  q: string;
  options: string[];
  /** index of the right option */
  answer: number;
  why: string;
}

/** The classroom challenge (before the break) and the knowledge check at the end, together. */
export const questions: Question[] = [
  {
    q: 'Which side is port?',
    options: ['The left, when you face the bow', 'The right, when you face the bow', 'Whichever side is on your left'],
    answer: 0,
    why: 'Port is the left side when you face the bow, and it stays port wherever you stand. Its sidelight is red.',
  },
  {
    q: 'What is a halyard for?',
    options: ['Adjusting a sail’s angle', 'Raising or lowering a sail', 'Tying the boat to the pontoon'],
    answer: 1,
    why: 'A halyard raises or lowers a sail. A sheet adjusts its angle, and a mooring line ties the boat to her berth.',
  },
  {
    q: 'Can we sail directly toward the wind?',
    options: ['Yes, with the sails pulled in tight', 'Only in light winds', 'No'],
    answer: 2,
    why: 'No. Most yachts sail no closer than about 45° to the wind. To get upwind, you zigzag from tack to tack.',
  },
  {
    q: 'What changes when we turn from close hauled to a beam reach?',
    options: ['We generally ease the sheets', 'We pull the sheets in', 'Nothing'],
    answer: 0,
    why: 'As you bear away from the wind, you generally ease the sheets and let the sails out.',
  },
  {
    q: 'Why must we stay clear of the boom during a gybe?',
    options: ['It is lowered onto the deck', 'It can swing across the boat violently', 'We needn’t: only in a tack'],
    answer: 1,
    why: 'In a gybe the stern passes through the wind and the boom can swing right across the boat, fast and hard.',
  },
  {
    q: '12 nautical miles at 4 knots: how long?',
    options: ['2 hours', '3 hours', '4 hours'],
    answer: 1,
    why: 'Distance ÷ speed = time: 12 ÷ 4 = 3 hours, before allowing for tides, current and delays.',
  },
  {
    q: 'Coming in from sea in IALA Region A, which side do you keep a red can on?',
    options: ['Port', 'Starboard', 'Either'],
    answer: 0,
    why: 'In the direction of buoyage, red cans are port-hand marks: keep them on your port side. Check the chart for the direction of buoyage.',
  },
  {
    q: 'Which side of an east cardinal mark is safe?',
    options: ['The east', 'The west', 'Either side'],
    answer: 0,
    why: 'A cardinal mark is named for the side you pass it on: pass east of an east cardinal. Check the chart for safe water.',
  },
  {
    q: 'Two yachts on opposite tacks are on a collision course. Who gives way?',
    options: ['The one on starboard tack', 'The one on port tack', 'The bigger one'],
    answer: 1,
    why: 'The yacht on port tack, with the wind over her port side, keeps out of the way (COLREGs Rule 12), subject to the other rules.',
  },
];

export type Vessel = {
  label: 'A' | 'B';
  x: number;
  y: number;
  heading: number;
  kind: 'sail' | 'power' | 'motoring';
  /** where her name goes, if not astern of her */
  tag?: { x: number; y: number };
};

export interface Scenario {
  title: string;
  setup: string;
  vessels: [Vessel, Vessel];
  answer: 'A' | 'B';
  why: string;
}

/** Who gives way? Wind from the top of each diagram; headings in degrees relative to it. */
export const scenarios: Scenario[] = [
  {
    title: 'Opposite tacks',
    setup: 'Two yachts under sail are closing. A has the wind over her port side; B has it over her starboard side.',
    vessels: [
      { label: 'A', x: -78, y: 62, heading: 45, kind: 'sail' },
      { label: 'B', x: 78, y: 62, heading: 315, kind: 'sail' },
    ],
    answer: 'A',
    why: 'A is on port tack, so she keeps out of the way of B, on starboard tack (Rule 12). If you are on port tack and can’t tell which tack the other yacht is on, give way.',
  },
  {
    title: 'Same tack',
    setup: 'Both yachts have the wind over their starboard side. A is closer to the wind than B.',
    vessels: [
      { label: 'A', x: 70, y: -40, heading: 250, kind: 'sail' },
      { label: 'B', x: 70, y: 52, heading: 290, kind: 'sail' },
    ],
    answer: 'A',
    why: 'On the same tack, the windward yacht keeps out of the way of the leeward one (Rule 12). A is to windward: on the side the wind comes from, opposite her mainsail.',
  },
  {
    title: 'Overtaking',
    setup: 'A, under sail, is catching up with B, a slower motor boat, from behind.',
    vessels: [
      { label: 'A', x: 30, y: -58, heading: 200, kind: 'sail' },
      { label: 'B', x: 0, y: 26, heading: 200, kind: 'power', tag: { x: 62, y: 34 } },
    ],
    answer: 'A',
    why: 'Any vessel overtaking another keeps out of its way, even a sailing yacht overtaking a motor boat (Rule 13). The overtaking rule comes before the rules between sail and power.',
  },
  {
    title: 'Power and sail',
    setup: 'A, a motor boat, and B, a yacht under sail, are crossing in open water.',
    vessels: [
      { label: 'A', x: -124, y: 18, heading: 90, kind: 'power' },
      { label: 'B', x: 74, y: 72, heading: 300, kind: 'sail' },
    ],
    answer: 'A',
    why: 'A power-driven vessel generally keeps out of the way of one under sail (Rule 18). Never assume a sailing yacht always has priority, though: she must not impede a large ship in a narrow channel or a traffic lane, for one.',
  },
  {
    title: 'Under engine',
    setup: 'Both yachts are motoring, sails down, and crossing. B is on A’s right.',
    vessels: [
      { label: 'A', x: 0, y: 70, heading: 0, kind: 'motoring' },
      { label: 'B', x: 104, y: -12, heading: 270, kind: 'motoring' },
    ],
    answer: 'A',
    why: 'A yacht using her engine is a power-driven vessel. When two power-driven vessels cross, the one with the other on her own starboard side gives way (Rule 15): here A. B holds her course and speed.',
  },
];

/** The video links kept from the original classroom, as their channels title them. */
export const videos: { topic: string; title: string; channel: string; url: string }[] = [
  { topic: 'How sailing works', title: 'How Sails Work or How Sailboats Sail into the Wind', channel: 'Stick Science', url: 'https://youtu.be/FCcKeOmYHFY' },
  { topic: 'Lift demonstration', title: 'The Physics of Sailing', channel: 'KQED', url: 'https://www.youtube.com/watch?v=yqwb4HIrORM' },
  { topic: 'Points of sail', title: 'How to sail: Points of Sail, part 2 of 5, close-hauled', channel: 'sailaboattv', url: 'https://www.youtube.com/watch?v=mTtKGr_4vYg' },
  { topic: 'Boat parts', title: 'Parts of a Boat', channel: 'USS Videos', url: 'https://www.youtube.com/watch?v=vZ6O8lB0cII' },
  { topic: 'Crew equipment', title: 'How to use a winch', channel: 'Lewmar', url: 'https://www.youtube.com/watch?v=SaC8V8ecdpw' },
  { topic: 'Rules on the water', title: 'Racing Rules of Sailing (10 basic rules)', channel: 'Sailboat Instructor', url: 'https://www.youtube.com/watch?v=vuQgxGQ1oDA' },
];

/** Three-point cards, as on the slides. */
export const cards = {
  winches: [
    { title: 'Follow the skipper', text: 'Use the correct winch and wrap the line the right way round.' },
    { title: 'Keep hands clear', text: 'Never wrap a line around your hand. A loaded line can injure fingers very quickly.' },
    { title: 'Release under control', text: 'Don’t open a loaded clutch without securing the line first.' },
  ],
  briefing: [
    { title: 'Personal safety', text: 'Wear a suitable lifejacket as the skipper tells you, and know where to clip on.' },
    { title: 'Moving around', text: 'One hand for the boat. Stay clear of the boom and of loaded lines.' },
    { title: 'Emergency briefing', text: 'Find the VHF radio, the flotation aids and the emergency equipment. Tell someone straight away if you feel unwell.' },
  ],
  colregs: [
    { title: 'Lookout', text: 'Keep a proper lookout, by sight, by hearing and by every other means you have.' },
    { title: 'Safe speed', text: 'Go at a speed that leaves you time and room to judge a danger and avoid it.' },
    { title: 'Act early', text: 'The give-way vessel takes early and substantial action. The stand-on vessel acts too, when she has to.' },
  ],
  readiness: [
    { title: 'Weather', text: 'Check the marine forecast: gusts, visibility and sea state.' },
    { title: 'Passage', text: 'Check depths, tides and currents, the route, the alternatives and the daylight.' },
    { title: 'Crew', text: 'Brief roles, equipment, emergency actions and limits.' },
  ],
  harbour: [
    { title: 'Anchoring', text: 'Check shelter, depth, seabed, swinging room and restrictions.' },
    { title: 'Mooring', text: 'Prepare fenders and lines. Never use your hands or feet to stop the yacht.' },
    { title: 'Teamwork', text: 'Agree roles, communicate clearly, and stop if you’re unsure.' },
  ],
  overboard: [
    { title: 'Raise the alarm', text: 'Shout “person overboard!” and alert the skipper.' },
    { title: 'Keep pointing', text: 'Keep your eyes and arm on the person in the water, and throw them something that floats if it’s safe.' },
    { title: 'Follow the plan', text: 'The skipper directs the recovery and the emergency calls.' },
  ],
};

/** Before choosing a shortcut over the shallows: what the chart alone doesn’t tell you. */
export const shortcutChecks = [
  'the boat’s draught',
  'chart datum and the actual water level',
  'the tide and the current',
  'local restrictions',
  'the weather',
  'up-to-date chart information',
];

export const nextParts = [
  { part: 'Part II', topic: 'Navigation and passage planning' },
  { part: 'Part III', topic: 'Weather and safety' },
  { part: 'Part IV', topic: 'Main manoeuvres and practical crew skills' },
];
