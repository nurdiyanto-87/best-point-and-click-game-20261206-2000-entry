// Mira & the Lantern Cat — bootstrap, game loop, and screenshot presets.
// The canvas is a fixed 1280x800 stage scaled to the window; the game runs
// entirely offline from its own files. `?shot=cover|play|win` jumps straight
// to a staged scene so the screenshots are real renders of this code.
import { DIALOGUE, H, W } from './config.js';
import * as audio from './audio.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { freshState, say, tick, tickWin } from './world.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const state = freshState();
state.muted = false;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function startGame() {
  if (state.screen !== 'title') return;
  state.screen = 'play';
  state.idleSince = state.time;
  say(state, DIALOGUE.intro, 10);
  audio.playClick();
  announce('The game has begun. Mira stands in her cottage at dusk.');
}

function restart() {
  const keepMuted = state.muted;
  const next = freshState();
  next.muted = keepMuted;
  Object.keys(state).forEach((k) => delete state[k]);
  Object.assign(state, next);
  state.screen = 'play';
  state.idleSince = state.time;
  say(state, DIALOGUE.intro, 10);
  announce('The game restarted.');
}

function toggleMute() {
  state.muted = !state.muted;
  audio.setMuted(state.muted);
  announce(state.muted ? 'Sound off.' : 'Sound on.');
}

function announce(text) {
  if (status) status.textContent = text;
}

attachInput(canvas, state, { startGame, restart, toggleMute });

// ---- screenshot presets: real renders of the game in staged states ----
// cover: the money shot — fire lit, lantern lit, both items in the
// inventory with the brass key selected, Mira at the music box, dialogue up.
// play: early game — the drawer open, the matchbox waiting to be taken.
// win: the music box open and the lullaby playing.
function applyShot(shot) {
  if (shot === 'cover') {
    state.screen = 'play';
    state.drawerOpen = true;
    state.hasMatches = true;
    state.fireLit = true;
    state.lanternLit = true;
    state.catAtHearth = true;
    state.keyRevealed = true;
    state.hasKey = true;
    state.inventory = ['matches', 'key'];
    state.selected = 'key';
    state.miraX = 640;
    state.miraTargetX = 640;
    state.miraFacing = 1;
    say(state, 'Mira: The star-shaped keyhole... this little brass key has to fit.', 60);
  } else if (shot === 'play') {
    state.screen = 'play';
    state.drawerOpen = true;
    state.miraX = 330;
    state.miraTargetX = 330;
    say(state, 'Mira: The drawer creaks open... a box of matches, just what I need!', 60);
  } else if (shot === 'win') {
    state.screen = 'win';
    state.drawerOpen = true;
    state.hasMatches = true;
    state.fireLit = true;
    state.lanternLit = true;
    state.catAtHearth = true;
    state.keyRevealed = true;
    state.hasKey = true;
    state.musicBoxOpen = true;
    state.inventory = ['matches', 'key'];
    state.miraX = 640;
    state.miraTargetX = 640;
    state.winAt = 0;
    say(state, DIALOGUE.musicBoxOpen, 60);
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  // Let the first frames settle (flames, sparkles) before a screenshot.
  state.time = 2.5;
  applyShot(shot);
  window.__shotReady = true;
}

// ---- the loop ----
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.screen === 'win') tickWin(state, dt);
  else tick(state, dt);
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated play-tests (and for curious players).
window.__game = {
  state,
  startGame,
  restart,
  version: 'mira-lantern-cat-1.0.0',
};
