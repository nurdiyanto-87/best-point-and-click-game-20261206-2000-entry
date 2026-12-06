// Mira & the Lantern Cat — shared constants and scene data.
// A cosy original point-and-click adventure: a lighthouse keeper's cottage at dusk.
export const W = 1280;
export const H = 800;

// The cottage scene is laid out on a fixed 1280x800 stage; the canvas scales to the window.
export const SCENE = {
  // Big round window with the dusk sea (left).
  window: { x: 90, y: 32, r: 150 },
  // Storm lantern hanging by the door (left wall).
  lantern: { x: 300, y: 72, w: 84, h: 150 },
  // The locked music box on the mantel (centre-right).
  musicBox: { x: 700, y: 252, w: 150, h: 92 },
  // The fireplace (right wall).
  fireplace: { x: 1010, y: 322, w: 210, h: 250 },
  // The desk with its drawer (bottom-left).
  desk: { x: 150, y: 482, w: 300, h: 130 },
  drawer: { x: 190, y: 522, w: 110, h: 56 },
  // The matchbox, revealed inside the open drawer.
  matchbox: { x: 205, y: 528, w: 80, h: 44 },
  // The rug where Biscuit the cat naps (centre floor).
  rug: { x: 470, y: 552, w: 330, h: 80 },
  // The brass key, glinting under the rug once the cat moves away.
  key: { x: 600, y: 586, w: 70, h: 30 },
  // Where Mira stands at the start, and the hearth spot the cat moves to.
  miraStart: { x: 430, y: 482 },
  hearth: { x: 1080, y: 582 },
};

// Hotspots the player can click. `label` is the tooltip; `hint` is the examine line.
export const HOTSPOTS = [
  { id: 'musicBox', label: 'The locked music box', rect: { x: 690, y: 242, w: 170, h: 110 } },
  { id: 'lantern', label: 'The storm lantern', rect: { x: 288, y: 60, w: 108, h: 170 } },
  { id: 'fireplace', label: 'The cold fireplace', rect: { x: 1000, y: 312, w: 230, h: 270 } },
  { id: 'drawer', label: 'The desk drawer', rect: { x: 180, y: 512, w: 130, h: 76 } },
  { id: 'cat', label: 'Biscuit the cat', rect: { x: 500, y: 522, w: 260, h: 110 } },
  { id: 'matchbox', label: 'A box of matches', rect: { x: 198, y: 520, w: 96, h: 58 }, hidden: true },
  { id: 'key', label: 'Something glinting', rect: { x: 590, y: 580, w: 90, h: 44 }, hidden: true },
  { id: 'window', label: 'The round window', rect: { x: 60, y: 2, w: 300, h: 300 } },
];

export const ITEMS = {
  matches: { name: 'Matches', key: '1', color: '#e8b64c' },
  key: { name: 'Brass key', key: '2', color: '#f2d06b' },
};

// An original music-box melody (Mira's mother's lullaby, invented for this game).
// Notes are [frequency in Hz, beats]; a gentle waltz in C major.
export const LULLABY = [
  [523.25, 1], [659.25, 1], [783.99, 1], [1046.5, 2],
  [987.77, 1], [783.99, 1], [659.25, 1], [523.25, 2],
  [587.33, 1], [698.46, 1], [880.0, 1], [1046.5, 2],
  [987.77, 1], [880.0, 1], [783.99, 1], [659.25, 3],
];

export const DIALOGUE = {
  intro: 'Mira: The storm is coming, Biscuit. Grandma\'s music box has been locked for years...',
  drawerClosed: 'Mira: The desk drawer is stuck... there! It creaks open.',
  gotMatches: 'Mira: A box of matches! Just what a cold cottage needs.',
  needMatches: 'Mira: The fireplace is cold and dark. I need something to light it with.',
  fireLit: 'Mira: Warm at last! Biscuit pads over to the hearth... wait, what was under the rug?',
  keyFound: 'Mira: A little brass key, shaped like a star! It must fit the music box.',
  musicBoxLocked: 'Mira: Locked tight. The keyhole is shaped like a tiny star.',
  needKeySelected: 'Mira: I have the brass key — I should select it in my inventory first.',
  musicBoxOpen: 'Mira: It opens! Grandma\'s lullaby... I remember now.',
  lanternDark: 'Mira: The lantern is unlit. The storm will need its light.',
  lanternLit: 'Mira: There — the lantern glows warm against the storm.',
  catNap: 'Biscuit: *purrr* ... (He is not moving. Not for anything.)',
  catHearth: 'Biscuit: *mrrp!* (Warmth at last. The hearth is his now.)',
  windowLook: 'Mira: The sea is turning grey. The lighthouse lamp must be lit by nightfall.',
  drawerEmpty: 'Mira: Just old letters and a dried sprig of lavender now.',
  wrongItem: 'Mira: That won\'t work here.',
  hintIdle: 'Hint: Try the desk drawer — something useful is tucked inside.',
};
