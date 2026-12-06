// Mira & the Lantern Cat — mouse and keyboard input.
// Mouse: hover a hotspot to see its name, click to use it; click an inventory
// item to select it, then click a hotspot to use it there.
// Keyboard: Tab / arrows cycle hotspots, Enter uses the focused one,
// 1 / 2 select inventory items, Esc deselects, R restarts, M mutes.
import { H, ITEMS, SCENE, W } from './config.js';
import * as audio from './audio.js';
import { activateHotspot, hotspotAt, visibleHotspots } from './world.js';

function toStage(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * W,
    y: ((clientY - rect.top) / rect.height) * H,
  };
}

// The two inventory slots, in stage coordinates (must match render.js).
export function inventorySlotAt(x, y) {
  const barY = 706;
  if (y < barY + 10 || y > barY + 76) return null;
  if (x >= 880 && x <= 960) return 'matches';
  if (x >= 972 && x <= 1052) return 'key';
  return null;
}

export function attachInput(canvas, state, hooks) {
  const focusList = () => visibleHotspots(state).map((h) => h.id);
  const setFocus = (id) => {
    const list = focusList();
    state.focusIndex = Math.max(0, list.indexOf(id));
    state._focusList = list;
    state.hover = id;
  };

  canvas.addEventListener('pointermove', (event) => {
    const p = toStage(canvas, event.clientX, event.clientY);
    if (state.screen !== 'play') {
      state.hover = null;
      return;
    }
    const slot = inventorySlotAt(p.x, p.y);
    if (slot) {
      state.hover = null;
      canvas.style.cursor = state.inventory.includes(slot) ? 'pointer' : 'default';
      return;
    }
    const hot = hotspotAt(state, p.x, p.y);
    state.hover = hot ? hot.id : null;
    if (hot) setFocus(hot.id);
    canvas.style.cursor = hot ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    audio.unlockAudio();
    const p = toStage(canvas, event.clientX, event.clientY);
    if (state.screen === 'title') {
      hooks.startGame();
      return;
    }
    if (state.screen === 'win') {
      hooks.restart();
      return;
    }
    const slot = inventorySlotAt(p.x, p.y);
    if (slot) {
      if (state.inventory.includes(slot)) {
        state.selected = state.selected === slot ? null : slot;
        audio.playClick();
      }
      return;
    }
    const hot = hotspotAt(state, p.x, p.y);
    if (hot) activateHotspot(state, hot);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'm' || key === 'M') {
      hooks.toggleMute();
      return;
    }
    if (key === 'r' || key === 'R') {
      if (state.screen !== 'title') hooks.restart();
      return;
    }
    if (state.screen === 'title') {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        hooks.startGame();
      }
      return;
    }
    if (state.screen === 'win') {
      if (key === 'Enter' || key === ' ') {
        event.preventDefault();
        hooks.restart();
      }
      return;
    }
    if (key === 'Tab' || key === 'ArrowRight' || key === 'ArrowLeft') {
      event.preventDefault();
      const list = focusList();
      if (list.length === 0) return;
      const dir = key === 'ArrowLeft' ? -1 : 1;
      state.focusIndex = (state.focusIndex + dir + list.length) % list.length;
      state._focusList = list;
      state.hover = list[state.focusIndex];
      audio.playClick();
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      const list = focusList();
      const id = list[state.focusIndex];
      const hot = visibleHotspots(state).find((h) => h.id === id);
      if (hot) activateHotspot(state, hot);
      return;
    }
    if (key === 'Escape') {
      state.selected = null;
      return;
    }
    if (key === '1' || key === '2') {
      const item = key === '1' ? 'matches' : 'key';
      if (state.inventory.includes(item)) {
        state.selected = state.selected === item ? null : item;
        audio.playClick();
      }
      return;
    }
  });

  // Keep the inventory slot geometry in one place for the tests.
  state._inventorySlots = { barY: 706, matches: { x: 880, w: 80 }, key: { x: 972, w: 80 } };
  state._focusList = focusList();
}
