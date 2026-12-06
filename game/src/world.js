// Mira & the Lantern Cat — game state and the puzzle chain.
// The chain: drawer -> matches -> fireplace -> the cat moves -> brass key
// -> music box. Lighting the lantern is an optional side delight.
import { DIALOGUE, HOTSPOTS, LULLABY, SCENE } from './config.js';
import * as audio from './audio.js';

export function freshState() {
  return {
    screen: 'title', // 'title' | 'play' | 'win'
    time: 0,
    // Puzzle flags.
    drawerOpen: false,
    hasMatches: false,
    fireLit: false,
    lanternLit: false,
    keyRevealed: false,
    hasKey: false,
    musicBoxOpen: false,
    // Inventory: ordered list of item ids; `selected` is the active one.
    inventory: [],
    selected: null,
    // Dialogue line shown in the dialogue box.
    dialogue: { speaker: 'Mira', text: DIALOGUE.intro },
    dialogueUntil: Infinity,
    // Mira walks toward whatever she just clicked.
    miraX: SCENE.miraStart.x,
    miraTargetX: SCENE.miraStart.x,
    miraFacing: 1,
    miraWalking: false,
    // Biscuit naps on the rug, then moves to the hearth once the fire is lit.
    catAtHearth: false,
    // Interaction.
    hover: null,
    focusIndex: 0,
    winAt: 0,
    idleSince: 0,
    hintShown: false,
    // Tiny floating sparkle particles for the magic moments.
    sparks: [],
  };
}

export function inventoryHas(state, item) {
  return state.inventory.includes(item);
}

export function say(state, text, seconds = 8) {
  state.dialogue = { speaker: 'Mira', text };
  state.dialogueUntil = state.time + seconds;
  state.idleSince = state.time;
}

function addSparkles(state, x, y, count, color = '#ffd97a') {
  for (let i = 0; i < count; i++) {
    state.sparks.push({
      x: x + (Math.random() - 0.5) * 90,
      y: y + (Math.random() - 0.5) * 50,
      vx: (Math.random() - 0.5) * 12,
      vy: -18 - Math.random() * 22,
      life: 1,
      size: 2 + Math.random() * 3.5,
      color,
    });
  }
}

// Which hotspots can be used right now (hidden ones appear when revealed).
export function visibleHotspots(state) {
  return HOTSPOTS.filter((h) => {
    if (h.id === 'matchbox') return state.drawerOpen && !state.hasMatches;
    if (h.id === 'key') return state.keyRevealed && !state.hasKey;
    if (h.id === 'cat') return true;
    return true;
  });
}

export function hotspotAt(state, x, y) {
  const list = visibleHotspots(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const r = list[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return list[i];
  }
  return null;
}

// Mira strolls toward the clicked spot while the action plays out.
function walkTo(state, x) {
  state.miraTargetX = Math.max(120, Math.min(1160, x));
  state.miraFacing = state.miraTargetX >= state.miraX ? 1 : -1;
  state.miraWalking = true;
}

export function useItemOn(state, item, hotspotId) {
  if (item === 'matches' && hotspotId === 'fireplace') {
    lightFire(state);
    return true;
  }
  if (item === 'matches' && hotspotId === 'lantern') {
    lightLantern(state);
    return true;
  }
  if (item === 'key' && hotspotId === 'musicBox') {
    openMusicBox(state);
    return true;
  }
  say(state, DIALOGUE.wrongItem);
  audio.playClick();
  return false;
}

function lightFire(state) {
  if (state.fireLit) {
    say(state, 'Mira: The fire crackles happily. Biscuit approves.');
    return;
  }
  state.fireLit = true;
  state.catAtHearth = true;
  state.keyRevealed = true;
  audio.playFire();
  addSparkles(state, 1115, 442, 16, '#ffb347');
  say(state, DIALOGUE.fireLit, 9);
}

function lightLantern(state) {
  if (state.lanternLit) {
    say(state, 'Mira: The lantern burns steady and warm.');
    return;
  }
  state.lanternLit = true;
  audio.playFire();
  addSparkles(state, 342, 142, 10, '#ffe9a8');
  say(state, DIALOGUE.lanternLit);
}

function openMusicBox(state) {
  state.musicBoxOpen = true;
  state.screen = 'win';
  state.winAt = state.time;
  audio.playUnlock();
  setTimeout(() => audio.playLullaby(LULLABY), 350);
  addSparkles(state, 775, 282, 26, '#ffe9a8');
  say(state, DIALOGUE.musicBoxOpen, 30);
}

// The main verb: what happens when the player clicks a hotspot.
export function activateHotspot(state, hotspot) {
  const id = hotspot.id;
  walkTo(state, hotspot.rect.x + hotspot.rect.w / 2);
  state.idleSince = state.time;

  // Using a selected inventory item on a hotspot.
  if (state.selected) {
    const item = state.selected;
    state.selected = null;
    if (useItemOn(state, item, id)) return;
    return;
  }

  switch (id) {
    case 'drawer': {
      if (!state.drawerOpen) {
        state.drawerOpen = true;
        audio.playClick();
        say(state, DIALOGUE.drawerClosed);
      } else if (state.hasMatches) {
        say(state, DIALOGUE.drawerEmpty);
        audio.playClick();
      } else {
        say(state, 'Mira: There is a little red box inside...');
        audio.playClick();
      }
      break;
    }
    case 'matchbox': {
      state.hasMatches = true;
      state.inventory.push('matches');
      audio.playPickup();
      addSparkles(state, 245, 542, 10);
      say(state, DIALOGUE.gotMatches);
      break;
    }
    case 'fireplace': {
      if (state.fireLit) {
        say(state, 'Mira: The fire crackles happily. Biscuit approves.');
        audio.playClick();
      } else if (!state.hasMatches) {
        say(state, DIALOGUE.needMatches);
        audio.playClick();
      } else {
        // Holding matches is enough: a point-and-click game should not
        // make the player guess the verb. Selecting them works too.
        lightFire(state);
      }
      break;
    }
    case 'key': {
      state.hasKey = true;
      state.inventory.push('key');
      audio.playPickup();
      addSparkles(state, 635, 600, 12);
      say(state, DIALOGUE.keyFound, 9);
      break;
    }
    case 'musicBox': {
      if (state.musicBoxOpen) break;
      if (!state.hasKey) {
        say(state, DIALOGUE.musicBoxLocked);
        audio.playClick();
      } else {
        say(state, DIALOGUE.needKeySelected);
        audio.playClick();
      }
      break;
    }
    case 'lantern': {
      if (state.lanternLit) {
        say(state, 'Mira: The lantern burns steady and warm.');
        audio.playClick();
      } else if (!state.hasMatches) {
        say(state, DIALOGUE.lanternDark);
        audio.playClick();
      } else {
        lightLantern(state);
      }
      break;
    }
    case 'cat': {
      audio.playPurr();
      say(state, state.catAtHearth ? DIALOGUE.catHearth : DIALOGUE.catNap);
      break;
    }
    case 'window': {
      say(state, DIALOGUE.windowLook);
      audio.playClick();
      break;
    }
    default:
      audio.playClick();
  }
}

// Advance the world a frame: walking, sparkles, idle hints, dialogue expiry.
export function tick(state, dt) {
  state.time += dt;
  if (state.miraWalking) {
    const dx = state.miraTargetX - state.miraX;
    const step = 260 * dt;
    if (Math.abs(dx) <= step) {
      state.miraX = state.miraTargetX;
      state.miraWalking = false;
    } else {
      state.miraX += Math.sign(dx) * step;
    }
  }
  for (const s of state.sparks) {
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vy += 26 * dt;
    s.life -= dt * 0.9;
  }
  state.sparks = state.sparks.filter((s) => s.life > 0);
  if (state.time > state.dialogueUntil && state.dialogue.text !== '') {
    state.dialogue = { speaker: '', text: '' };
  }
  if (
    state.screen === 'play' &&
    !state.hintShown &&
    !state.hasMatches &&
    state.time - state.idleSince > 25
  ) {
    state.hintShown = true;
    say(state, DIALOGUE.hintIdle, 10);
  }
}

// The win screen's own state: stars drift, the lullaby replays every so often.
export function tickWin(state, dt) {
  tick(state, dt);
  if (state.time - state.winAt > 14) {
    state.winAt = state.time;
    audio.playLullaby(LULLABY);
  }
}
