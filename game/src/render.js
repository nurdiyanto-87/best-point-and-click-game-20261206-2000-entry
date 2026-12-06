// Mira & the Lantern Cat — every pixel is painted in code: the cottage at dusk,
// the sea through the round window, Mira, Biscuit, and all the hotspots.
import { H, HOTSPOTS, ITEMS, SCENE, W } from './config.js';

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = '"Trebuchet MS", Verdana, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Deterministic twinkles for the dusk sky (no Math.random per frame).
function starAt(i) {
  const xs = [0.18, 0.42, 0.66, 0.85, 0.3, 0.55, 0.78, 0.12, 0.93, 0.5];
  const ys = [0.14, 0.08, 0.2, 0.1, 0.3, 0.26, 0.34, 0.4, 0.28, 0.42];
  return [xs[i % 10], ys[i % 10]];
}

function drawSky(ctx, t, cx, cy, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  sky.addColorStop(0, '#2c2a55');
  sky.addColorStop(0.55, '#7a5a8a');
  sky.addColorStop(0.85, '#e8907c');
  sky.addColorStop(1, '#f7c489');
  ctx.fillStyle = sky;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // Early stars.
  for (let i = 0; i < 10; i++) {
    const [sx, sy] = starAt(i);
    const tw = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 2.1);
    ctx.fillStyle = `rgba(255, 244, 200, ${0.35 + 0.55 * tw})`;
    ctx.beginPath();
    ctx.arc(cx - r + sx * r * 2, cy - r + sy * r * 1.1, 1.6 + tw, 0, Math.PI * 2);
    ctx.fill();
  }
  // The moon.
  ctx.fillStyle = '#fdf3d0';
  ctx.beginPath();
  ctx.arc(cx + r * 0.45, cy - r * 0.55, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220, 200, 160, 0.7)';
  ctx.beginPath();
  ctx.arc(cx + r * 0.45 - 6, cy - r * 0.55 - 3, 4, 0, Math.PI * 2);
  ctx.fill();
  // The sea and the far lighthouse with its sweeping beam.
  ctx.fillStyle = '#3d4a7a';
  ctx.fillRect(cx - r, cy + r * 0.28, r * 2, r);
  ctx.fillStyle = 'rgba(247, 196, 137, 0.35)';
  for (let i = 0; i < 4; i++) {
    const wy = cy + r * (0.42 + i * 0.16);
    const wob = Math.sin(t * 0.8 + i * 1.7) * 8;
    ctx.fillRect(cx - r + 20 + wob, wy, 60 + i * 22, 3);
  }
  const lx = cx + r * 0.62;
  const ly = cy + r * 0.3;
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(lx - 5, ly - 34, 10, 34);
  ctx.fillStyle = '#b8452f';
  ctx.fillRect(lx - 7, ly - 40, 14, 8);
  const beam = 0.5 + 0.5 * Math.sin(t * 0.5);
  ctx.save();
  ctx.translate(lx, ly - 36);
  ctx.rotate(-0.5 - beam * 0.35);
  const bg = ctx.createLinearGradient(0, 0, -150, 0);
  bg.addColorStop(0, 'rgba(255, 240, 180, 0.55)');
  bg.addColorStop(1, 'rgba(255, 240, 180, 0)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-150, -16);
  ctx.lineTo(-150, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
  // Wooden window frame and crossbars.
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy);
  ctx.lineTo(cx + r, cy);
  ctx.moveTo(cx, cy - r);
  ctx.lineTo(cx, cy + r);
  ctx.stroke();
  ctx.fillStyle = '#6b4a2c';
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();
}

function drawWallAndFloor(ctx) {
  const wall = ctx.createLinearGradient(0, 0, 0, 480);
  wall.addColorStop(0, '#8a6a48');
  wall.addColorStop(1, '#6e5236');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 480);
  ctx.strokeStyle = 'rgba(60, 38, 18, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 40; y < 480; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d4226';
  ctx.fillRect(0, 462, W, 18);
  const floor = ctx.createLinearGradient(0, 480, 0, H);
  floor.addColorStop(0, '#7d5c38');
  floor.addColorStop(1, '#5a3f24');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 480, W, H - 480);
  ctx.strokeStyle = 'rgba(40, 24, 10, 0.4)';
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 480);
    ctx.lineTo(x - 34, 622);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 556);
  ctx.lineTo(W, 556);
  ctx.stroke();
}

function drawRug(ctx, t) {
  const { x, y, w, h } = SCENE.rug;
  ctx.fillStyle = '#a34d3f';
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2);
  ctx.fill();
  ctx.fillStyle = '#c98a5a';
  ellipse(ctx, x + w / 2, y + h / 2, w / 2 - 22, h / 2 - 14);
  ctx.fill();
  ctx.fillStyle = '#a34d3f';
  ellipse(ctx, x + w / 2, y + h / 2, w / 2 - 48, h / 2 - 26);
  ctx.fill();
  ctx.strokeStyle = '#e8c98f';
  ctx.lineWidth = 3;
  ellipse(ctx, x + w / 2, y + h / 2, w / 2 - 60, h / 2 - 32);
  ctx.stroke();
}

function drawFireplace(ctx, state) {
  const { x, y, w, h } = SCENE.fireplace;
  const t = state.time;
  // Brick surround.
  ctx.fillStyle = '#9c5a44';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(60, 25, 15, 0.5)';
  ctx.lineWidth = 2;
  for (let by = y + 24; by < y + h; by += 26) {
    ctx.beginPath();
    ctx.moveTo(x, by);
    ctx.lineTo(x + w, by);
    ctx.stroke();
  }
  // Mantel.
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(x - 14, y - 18, w + 28, 24);
  ctx.fillStyle = '#8a6a48';
  ctx.fillRect(x - 14, y - 18, w + 28, 8);
  // Firebox.
  ctx.fillStyle = '#2b1a10';
  rr(ctx, x + 30, y + 90, w - 60, h - 120, 10);
  ctx.fill();
  // A little framed picture above the mantel.
  ctx.fillStyle = '#d9b380';
  ctx.fillRect(x + 52, y - 96, 106, 66);
  ctx.fillStyle = '#7a9cc0';
  ctx.fillRect(x + 58, y - 90, 94, 54);
  ctx.fillStyle = '#f7c489';
  ctx.beginPath();
  ctx.arc(x + 130, y - 72, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3d4a7a';
  ctx.fillRect(x + 58, y - 62, 94, 26);
  if (state.fireLit) {
    // Warm glow spilling onto the room.
    const glow = ctx.createRadialGradient(x + w / 2, y + 190, 10, x + w / 2, y + 190, 260);
    glow.addColorStop(0, 'rgba(255, 170, 60, 0.28)');
    glow.addColorStop(1, 'rgba(255, 170, 60, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 180, y - 60, w + 360, h + 160);
    // Logs and dancing flames.
    ctx.fillStyle = '#4a2c16';
    ctx.save();
    ctx.translate(x + w / 2, y + h - 52);
    ctx.rotate(0.12);
    ctx.fillRect(-52, -8, 104, 14);
    ctx.restore();
    ctx.save();
    ctx.translate(x + w / 2, y + h - 52);
    ctx.rotate(-0.1);
    ctx.fillRect(-48, -6, 96, 12);
    ctx.restore();
    for (let i = 0; i < 3; i++) {
      const fl = 46 + Math.sin(t * 5 + i * 2.2) * 12;
      const fx = x + w / 2 + (i - 1) * 26 + Math.sin(t * 3 + i) * 4;
      const fy = y + h - 52;
      const grad = ctx.createLinearGradient(0, fy, 0, fy - fl);
      grad.addColorStop(0, '#ff7a1a');
      grad.addColorStop(0.6, '#ffb347');
      grad.addColorStop(1, '#ffe98a');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(fx - 15, fy);
      ctx.quadraticCurveTo(fx - 18, fy - fl * 0.6, fx, fy - fl);
      ctx.quadraticCurveTo(fx + 18, fy - fl * 0.6, fx + 15, fy);
      ctx.closePath();
      ctx.fill();
    }
    // Embers.
    ctx.fillStyle = '#ffcf5e';
    for (let i = 0; i < 5; i++) {
      const ey = y + h - 46 - ((t * 30 + i * 23) % 60);
      const ex = x + w / 2 + Math.sin(t * 2 + i * 1.3) * 22;
      ctx.globalAlpha = 1 - ((t * 30 + i * 23) % 60) / 60;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath();
    ctx.moveTo(x + 60, y + h - 30);
    ctx.lineTo(x + w / 2, y + h - 66);
    ctx.lineTo(x + w - 60, y + h - 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#4a2c16';
    ctx.fillRect(x + 62, y + h - 44, 86, 12);
  }
}

function drawShelfAndMusicBox(ctx, state) {
  const t = state.time;
  // A wall shelf with a tiny potted plant and the music box.
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(640, 346, 280, 16);
  ctx.fillStyle = '#8a6a48';
  ctx.fillRect(640, 346, 280, 6);
  ctx.fillStyle = '#b8452f';
  ctx.beginPath();
  ctx.moveTo(872, 346);
  ctx.lineTo(880, 318);
  ctx.lineTo(908, 318);
  ctx.lineTo(916, 346);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d8a4a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(894, 318);
  ctx.quadraticCurveTo(878, 294, 872, 282);
  ctx.moveTo(894, 318);
  ctx.quadraticCurveTo(894, 290, 900, 274);
  ctx.moveTo(894, 318);
  ctx.quadraticCurveTo(912, 294, 918, 284);
  ctx.stroke();
  // The music box.
  const { x, y, w, h } = SCENE.musicBox;
  const glowPulse = 0.5 + 0.5 * Math.sin(t * 2.4);
  if (!state.musicBoxOpen) {
    ctx.fillStyle = `rgba(255, 217, 122, ${0.25 + 0.3 * glowPulse})`;
    rr(ctx, x - 8, y - 8, w + 16, h + 16, 14);
    ctx.fill();
  }
  ctx.fillStyle = '#7a4a26';
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#9c6a38';
  rr(ctx, x, y, w, 26, 8);
  ctx.fill();
  ctx.strokeStyle = '#e8c98f';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 6, y + 6, w - 12, 14);
  // A brass star inlay on the lid.
  ctx.fillStyle = state.musicBoxOpen ? '#ffe98a' : '#f2d06b';
  drawStar(ctx, x + w / 2, y + 46, 16, 5);
  ctx.fillStyle = '#5d3a1c';
  ctx.font = 'italic 15px ' + SERIF;
  ctx.textAlign = 'center';
  ctx.fillText('for Mira', x + w / 2, y + h - 10);
  if (state.musicBoxOpen) {
    // Lid swung open, light and notes rising.
    ctx.save();
    ctx.translate(x + 8, y);
    ctx.rotate(-0.9);
    ctx.fillStyle = '#8a5a30';
    rr(ctx, -6, -26, w, 26, 8);
    ctx.fill();
    ctx.restore();
    const glow = ctx.createRadialGradient(x + w / 2, y, 4, x + w / 2, y, 130);
    glow.addColorStop(0, 'rgba(255, 233, 138, 0.55)');
    glow.addColorStop(1, 'rgba(255, 233, 138, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 110, y - 130, w + 220, 260);
    ctx.fillStyle = '#5d3a1c';
    ctx.font = 'bold 26px ' + SERIF;
    ctx.textAlign = 'center';
    const notes = ['♪', '♫', '♪', '♫'];
    notes.forEach((n, i) => {
      const ny = y - 30 - ((t * 26 + i * 34) % 110);
      ctx.globalAlpha = 1 - ((t * 26 + i * 34) % 110) / 130;
      ctx.fillText(n, x + 20 + i * 38 + Math.sin(t * 2 + i) * 6, ny);
    });
    ctx.globalAlpha = 1;
  }
}

function drawStar(ctx, cx, cy, r, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (i * Math.PI) / points - Math.PI / 2;
    const px = cx + Math.cos(a) * rad;
    const py = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawLantern(ctx, state) {
  const t = state.time;
  const { x, y, w, h } = SCENE.lantern;
  const cx = x + w / 2;
  // Hanging chain and hook.
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 18);
  ctx.lineTo(cx, y);
  ctx.stroke();
  if (state.lanternLit) {
    const glow = ctx.createRadialGradient(cx, y + h / 2, 8, cx, y + h / 2, 150);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.5)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 150, y - 60, 300, 300);
  }
  // Lantern body.
  ctx.fillStyle = '#2e2a24';
  ctx.fillRect(cx - 26, y, 52, 10);
  ctx.fillStyle = state.lanternLit ? '#ffe9a8' : '#8a8578';
  ctx.globalAlpha = state.lanternLit ? 0.9 + 0.1 * Math.sin(t * 6) : 1;
  rr(ctx, cx - 30, y + 10, 60, h - 30, 8);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = '#2e2a24';
  ctx.lineWidth = 5;
  rr(ctx, cx - 30, y + 10, 60, h - 30, 8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, y + 10);
  ctx.lineTo(cx, y + h - 20);
  ctx.stroke();
  ctx.fillStyle = '#2e2a24';
  rr(ctx, cx - 34, y + h - 20, 68, 12, 6);
  ctx.fill();
  if (state.lanternLit) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(cx, y + h / 2 + 8, 7, 16 + Math.sin(t * 7) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDesk(ctx, state) {
  const { x, y, w, h } = SCENE.desk;
  // Desk body and top.
  ctx.fillStyle = '#7a5230';
  rr(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#96683e';
  rr(ctx, x - 10, y - 12, w + 20, 20, 8);
  ctx.fill();
  // Inkwell, quill and a stack of letters.
  ctx.fillStyle = '#2e2a24';
  ctx.beginPath();
  ctx.arc(x + 250, y - 2, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2ead8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 250, y - 4);
  ctx.quadraticCurveTo(x + 280, y - 30, x + 305, y - 34);
  ctx.stroke();
  ctx.fillStyle = '#efe3c2';
  ctx.save();
  ctx.translate(x + 150, y - 4);
  ctx.rotate(-0.06);
  ctx.fillRect(0, 0, 74, 10);
  ctx.fillRect(4, -4, 66, 10);
  ctx.restore();
  // The drawer.
  const d = SCENE.drawer;
  if (state.drawerOpen) {
    // The open drawer slides down, leaving the cavity (and the matchbox)
    // visible above it.
    ctx.fillStyle = '#5d3a1c';
    ctx.fillRect(d.x - 6, d.y + 4, d.w + 12, d.h - 6);
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(d.x, d.y + 8, d.w, d.h - 14);
    if (!state.hasMatches) {
      drawMatchboxIcon(ctx, SCENE.matchbox.x + 40, SCENE.matchbox.y + 22, 1);
    }
  }
  const frontY = state.drawerOpen ? d.y + 34 : d.y;
  ctx.fillStyle = '#8a5f36';
  rr(ctx, d.x, frontY, d.w, d.h, 6);
  ctx.fill();
  ctx.strokeStyle = '#5d3a1c';
  ctx.lineWidth = 2;
  ctx.strokeRect(d.x + 4, frontY + 4, d.w - 8, d.h - 8);
  ctx.fillStyle = '#e8c98f';
  ctx.beginPath();
  ctx.arc(d.x + d.w / 2, frontY + d.h / 2, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a1c';
  ctx.beginPath();
  ctx.arc(d.x + d.w / 2, frontY + d.h / 2, 3, 0, Math.PI * 2);
  ctx.fill();
  // A candle on the desk.
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(x + 40, y - 34, 12, 26);
  if (state.lanternLit || state.fireLit) {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.ellipse(x + 46, y - 40, 4, 8 + Math.sin(state.time * 8) * 1.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawMatchboxIcon(ctx, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#b8452f';
  rr(ctx, -26, -12, 52, 24, 4);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(-26, -12, 52, 7);
  ctx.fillStyle = '#f2ead8';
  ctx.font = 'bold 9px ' + SANS;
  ctx.textAlign = 'center';
  ctx.fillText('MATCHES', 0, 8);
  ctx.restore();
}

function drawKeyIcon(ctx, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#f2d06b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-8, 0, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1, 0);
  ctx.lineTo(24, 0);
  ctx.moveTo(18, 0);
  ctx.lineTo(18, 8);
  ctx.moveTo(24, 0);
  ctx.lineTo(24, 8);
  ctx.stroke();
  ctx.restore();
}

function drawCat(ctx, state) {
  const t = state.time;
  const onHearth = state.catAtHearth;
  const cx = onHearth ? 1090 : 620;
  const cy = onHearth ? 590 : 594;
  const breathe = Math.sin(t * 1.4) * 2;
  // Tail, curled around the body.
  ctx.strokeStyle = '#e08a3c';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 52, cy + 6);
  ctx.quadraticCurveTo(cx - 84, cy + 2, cx - 78, cy - 22 + Math.sin(t * 1.1) * 4);
  ctx.stroke();
  // Body, a sleepy loaf.
  ctx.fillStyle = '#e08a3c';
  ellipse(ctx, cx, cy + breathe * 0.4, 62, 30 + breathe);
  ctx.fill();
  ctx.fillStyle = '#f2a55c';
  ellipse(ctx, cx + 8, cy + 4 + breathe * 0.4, 44, 20);
  ctx.fill();
  // Stripes.
  ctx.strokeStyle = '#c96f2a';
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 22 - 8, cy - 26);
    ctx.lineTo(cx + i * 22 - 2, cy - 8);
    ctx.stroke();
  }
  // Head with ears.
  ctx.fillStyle = '#e08a3c';
  ctx.beginPath();
  ctx.moveTo(cx + 52, cy - 18);
  ctx.lineTo(cx + 58, cy - 44);
  ctx.lineTo(cx + 72, cy - 22);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + 78, cy - 20);
  ctx.lineTo(cx + 88, cy - 44);
  ctx.lineTo(cx + 94, cy - 18);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, cx + 74, cy - 12, 26, 20);
  ctx.fill();
  ctx.fillStyle = '#f2a55c';
  ellipse(ctx, cx + 74, cy - 6, 18, 12);
  ctx.fill();
  // Closed, dreaming eyes and a tiny nose.
  ctx.strokeStyle = '#5d3a1c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx + 62, cy - 16);
  ctx.quadraticCurveTo(cx + 67, cy - 12, cx + 72, cy - 16);
  ctx.moveTo(cx + 80, cy - 16);
  ctx.quadraticCurveTo(cx + 85, cy - 12, cx + 90, cy - 16);
  ctx.stroke();
  ctx.fillStyle = '#b8452f';
  ctx.beginPath();
  ctx.moveTo(cx + 74, cy - 6);
  ctx.lineTo(cx + 80, cy - 6);
  ctx.lineTo(cx + 77, cy - 2);
  ctx.closePath();
  ctx.fill();
  // A soft "Z" drifting up while he sleeps.
  ctx.fillStyle = 'rgba(90, 60, 40, 0.75)';
  ctx.font = 'bold 18px ' + SANS;
  ctx.textAlign = 'center';
  const zPhase = (t * 0.5) % 1;
  ctx.globalAlpha = 1 - zPhase;
  ctx.fillText('z', cx + 96, cy - 34 - zPhase * 26);
  ctx.globalAlpha = 1;
}

function drawMira(ctx, state) {
  const t = state.time;
  const x = state.miraX;
  const feetY = 612;
  const bob = state.miraWalking ? Math.abs(Math.sin(t * 9)) * 4 : Math.sin(t * 1.4) * 1.5;
  const hipY = feetY - 78 + bob * 0.4;
  // Shadow.
  ctx.fillStyle = 'rgba(30, 18, 8, 0.35)';
  ellipse(ctx, x, feetY + 4, 34, 7);
  ctx.fill();
  // Boots.
  ctx.fillStyle = '#4a2c16';
  rr(ctx, x - 20, feetY - 14, 16, 14, 4);
  ctx.fill();
  rr(ctx, x + 4, feetY - 14, 16, 14, 4);
  ctx.fill();
  // Teal dress.
  ctx.fillStyle = '#2f7a72';
  ctx.beginPath();
  ctx.moveTo(x - 16, hipY);
  ctx.lineTo(x + 16, hipY);
  ctx.lineTo(x + 30, feetY - 12);
  ctx.lineTo(x - 30, feetY - 12);
  ctx.closePath();
  ctx.fill();
  // Apron.
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(x - 10, hipY + 4);
  ctx.lineTo(x + 10, hipY + 4);
  ctx.lineTo(x + 16, feetY - 26);
  ctx.lineTo(x - 16, feetY - 26);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.strokeStyle = '#e8b58a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const swing = state.miraWalking ? Math.sin(t * 9) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(x - 14, hipY + 8);
  ctx.lineTo(x - 24, hipY + 34 + swing);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 14, hipY + 8);
  ctx.lineTo(x + 24, hipY + 34 - swing);
  ctx.stroke();
  // Head and hair.
  ctx.fillStyle = '#e8b58a';
  ctx.beginPath();
  ctx.arc(x, hipY - 26, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d3a1c';
  ctx.beginPath();
  ctx.arc(x, hipY - 30, 18, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, hipY - 46, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(x, hipY - 50, 3, 0, Math.PI * 2);
  ctx.fill();
  // Face: eyes and a smile, turned toward where she walks.
  ctx.fillStyle = '#2e2a24';
  const look = state.miraFacing * 3;
  ctx.beginPath();
  ctx.arc(x - 6 + look, hipY - 26, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 6 + look, hipY - 26, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a4a2c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + look, hipY - 20, 5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // A little scarf, fluttering.
  ctx.fillStyle = '#b8452f';
  ctx.beginPath();
  ctx.moveTo(x - 12, hipY - 12);
  ctx.quadraticCurveTo(x - 30, hipY - 6 + Math.sin(t * 3) * 3, x - 34, hipY + 2);
  ctx.lineTo(x - 26, hipY + 8);
  ctx.quadraticCurveTo(x - 16, hipY, x - 10, hipY - 4);
  ctx.closePath();
  ctx.fill();
}

function drawHotspotGlows(ctx, state) {
  const t = state.time;
  const pulse = 0.45 + 0.35 * Math.sin(t * 2.6);
  for (const h of HOTSPOTS) {
    if (h.id === 'matchbox' && !(state.drawerOpen && !state.hasMatches)) continue;
    if (h.id === 'key' && !(state.keyRevealed && !state.hasKey)) continue;
    const isHot = state.hover === h.id || state.focusIndex >= 0 && visibleFocus(state, h);
    const r = h.rect;
    ctx.save();
    ctx.strokeStyle = isHot
      ? `rgba(255, 225, 130, ${0.85})`
      : `rgba(255, 225, 130, ${pulse * 0.7})`;
    ctx.lineWidth = isHot ? 4 : 2.5;
    ctx.setLineDash([10, 8]);
    ctx.lineDashOffset = -t * 22;
    rr(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 14);
    ctx.stroke();
    ctx.setLineDash([]);
    // A sparkle at the hotspot's corner.
    ctx.fillStyle = `rgba(255, 240, 180, ${0.6 + 0.4 * Math.sin(t * 3 + r.x)})`;
    drawStar(ctx, r.x + r.w - 4, r.y + 2, 7, 4);
    ctx.restore();
    if (isHot) {
      ctx.font = 'bold 15px ' + SANS;
      const label = h.label;
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(W - tw - 28, r.x + r.w / 2 - tw / 2 - 10));
      const ly = Math.max(8, r.y - 34);
      ctx.fillStyle = 'rgba(30, 20, 10, 0.88)';
      rr(ctx, lx, ly, tw + 20, 26, 8);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.textAlign = 'left';
      ctx.fillText(label, lx + 10, ly + 18);
    }
  }
}

function visibleFocus(state, h) {
  const list = state._focusList || [];
  return list[state.focusIndex] === h.id;
}

function drawDialogue(ctx, state) {
  const { speaker, text } = state.dialogue;
  if (!text) return;
  const boxY = 622;
  ctx.fillStyle = 'rgba(24, 16, 8, 0.82)';
  rr(ctx, 24, boxY, W - 48, 78, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 201, 143, 0.7)';
  ctx.lineWidth = 2;
  rr(ctx, 24, boxY, W - 48, 78, 12);
  ctx.stroke();
  ctx.font = 'bold 16px ' + SANS;
  ctx.fillStyle = '#e8b64c';
  ctx.textAlign = 'left';
  ctx.fillText(speaker, 44, boxY + 26);
  ctx.font = '17px ' + SANS;
  ctx.fillStyle = '#f7ead0';
  const lines = wrapText(ctx, text, W - 120);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 44, boxY + 52 + i * 22);
  });
}

function drawInventory(ctx, state) {
  const barY = 706;
  ctx.fillStyle = 'rgba(24, 16, 8, 0.9)';
  ctx.fillRect(0, barY, W, H - barY);
  ctx.fillStyle = '#e8c98f';
  ctx.font = 'bold 15px ' + SANS;
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, barY + 30);
  ctx.font = '13px ' + SANS;
  ctx.fillStyle = 'rgba(247, 234, 208, 0.65)';
  ctx.fillText('Click an item to select it, then click where to use it  ·  Tab cycles hotspots, Enter uses, R restarts, M mutes', 150, barY + 30);
  const slotX = 880;
  ['matches', 'key'].forEach((itemId, i) => {
    const x = slotX + i * 92;
    const owned = state.inventory.includes(itemId);
    const selected = state.selected === itemId;
    ctx.fillStyle = selected ? 'rgba(232, 182, 76, 0.35)' : 'rgba(255, 255, 255, 0.08)';
    rr(ctx, x, barY + 10, 80, 66, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#e8b64c' : 'rgba(232, 201, 143, 0.5)';
    ctx.lineWidth = selected ? 3 : 2;
    rr(ctx, x, barY + 10, 80, 66, 10);
    ctx.stroke();
    if (owned) {
      if (itemId === 'matches') drawMatchboxIcon(ctx, x + 40, barY + 34, 1.15);
      else drawKeyIcon(ctx, x + 40, barY + 36, 1.15);
      ctx.fillStyle = '#f7ead0';
      ctx.font = '12px ' + SANS;
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name, x + 40, barY + 68);
      ctx.fillStyle = '#e8b64c';
      ctx.font = 'bold 12px ' + SANS;
      ctx.fillText(`[${ITEMS[itemId].key}]`, x + 68, barY + 24);
    } else {
      ctx.fillStyle = 'rgba(247, 234, 208, 0.35)';
      ctx.font = '22px ' + SANS;
      ctx.textAlign = 'center';
      ctx.fillText('?', x + 40, barY + 48);
    }
  });
  // Mute state, top-right corner.
  ctx.fillStyle = 'rgba(24, 16, 8, 0.7)';
  rr(ctx, W - 118, 12, 106, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.font = '13px ' + SANS;
  ctx.textAlign = 'center';
  ctx.fillText(state.muted ? 'Sound: off (M)' : 'Sound: on (M)', W - 65, 31);
}

function drawTitle(ctx, state) {
  const t = state.time;
  ctx.fillStyle = 'rgba(20, 14, 30, 0.62)';
  ctx.fillRect(0, 0, W, H);
  // A glowing music box as the title emblem.
  ctx.save();
  ctx.translate(W / 2, 200);
  ctx.fillStyle = `rgba(255, 217, 122, ${0.25 + 0.2 * Math.sin(t * 2)})`;
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a4a26';
  rr(ctx, -90, -34, 180, 68, 10);
  ctx.fill();
  ctx.fillStyle = '#9c6a38';
  rr(ctx, -90, -34, 180, 30, 10);
  ctx.fill();
  ctx.fillStyle = '#f2d06b';
  drawStar(ctx, 0, 8, 20, 5);
  ctx.restore();
  ctx.font = 'bold 64px ' + SERIF;
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.fillText('Mira & the Lantern Cat', W / 2, 350);
  ctx.shadowBlur = 0;
  ctx.font = 'italic 24px ' + SERIF;
  ctx.fillStyle = '#f7ead0';
  ctx.fillText('A tiny point-and-click adventure in a lighthouse cottage', W / 2, 392);
  ctx.font = '19px ' + SANS;
  ctx.fillStyle = '#e8c98f';
  ctx.fillText('Help Mira light the cottage, find the brass key, and open Grandma\'s music box.', W / 2, 440);
  const blink = 0.55 + 0.45 * Math.sin(t * 3.2);
  ctx.fillStyle = `rgba(255, 233, 168, ${blink})`;
  ctx.font = 'bold 26px ' + SANS;
  ctx.fillText('— Click anywhere to begin —', W / 2, 520);
  ctx.fillStyle = 'rgba(247, 234, 208, 0.8)';
  ctx.font = '16px ' + SANS;
  ctx.fillText('Mouse: click hotspots and inventory items  ·  Keyboard: Tab + Enter, 1 / 2 select items, R restart, M mute', W / 2, 580);
  ctx.fillText('An original game: its own story, art and music. No files, no network — just this page.', W / 2, 610);
}

function drawWin(ctx, state) {
  const t = state.time;
  // Stars drift over the scene.
  for (let i = 0; i < 26; i++) {
    const [sx, sy] = starAt(i);
    const x = (sx * W + Math.sin(t * 0.4 + i) * 12) % W;
    const y = sy * 420 + ((t * 8 + i * 47) % 60);
    ctx.fillStyle = `rgba(255, 240, 180, ${0.4 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))})`;
    drawStar(ctx, x, y, 3 + (i % 3), 4);
  }
  ctx.fillStyle = 'rgba(20, 14, 30, 0.38)';
  ctx.fillRect(0, 0, W, 240);
  ctx.fillStyle = 'rgba(20, 14, 30, 0.45)';
  ctx.fillRect(0, 700, W, 100);
  ctx.font = 'bold 56px ' + SERIF;
  ctx.fillStyle = '#ffe9a8';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 16;
  ctx.fillText('The Music Box Plays Again', W / 2, 108);
  ctx.shadowBlur = 0;
  ctx.font = 'italic 23px ' + SERIF;
  ctx.fillStyle = '#f7ead0';
  ctx.fillText('Grandma\'s lullaby fills the cottage — and Biscuit is asleep by the fire, dreaming of stars.', W / 2, 150);
  ctx.font = '19px ' + SANS;
  ctx.fillStyle = '#e8c98f';
  ctx.fillText('You lit the fire, found the brass key, and opened the music box. The lighthouse lamp can wait until morning.', W / 2, 186);
  const blink = 0.55 + 0.45 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(255, 233, 168, ${blink})`;
  ctx.font = 'bold 24px ' + SANS;
  ctx.fillText('— Click or press R to play again —', W / 2, 224);
}

export function render(ctx, state) {
  ctx.clearRect(0, 0, W, H);
  drawWallAndFloor(ctx);
  drawSky(ctx, state.time, SCENE.window.x + SCENE.window.r, SCENE.window.y + SCENE.window.r, SCENE.window.r);
  drawRug(ctx, state.time);
  drawFireplace(ctx, state);
  drawShelfAndMusicBox(ctx, state);
  drawLantern(ctx, state);
  drawDesk(ctx, state);
  // The brass key glints under the rug once revealed.
  if (state.keyRevealed && !state.hasKey) {
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 4);
    ctx.save();
    ctx.globalAlpha = pulse;
    drawKeyIcon(ctx, SCENE.key.x + 35, SCENE.key.y + 15, 1.2);
    ctx.restore();
    ctx.fillStyle = `rgba(255, 240, 180, ${0.5 * pulse})`;
    drawStar(ctx, SCENE.key.x + 35, SCENE.key.y - 2, 8, 4);
  }
  drawCat(ctx, state);
  drawMira(ctx, state);
  // Sparkles.
  for (const s of state.sparks) {
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.fillStyle = s.color;
    drawStar(ctx, s.x, s.y, s.size, 4);
  }
  ctx.globalAlpha = 1;
  if (state.screen === 'play') drawHotspotGlows(ctx, state);
  if (state.screen !== 'title') {
    drawDialogue(ctx, state);
    drawInventory(ctx, state);
  }
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'win') drawWin(ctx, state);
}
