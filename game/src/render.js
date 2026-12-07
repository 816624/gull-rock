// All painting, in one place. The game is a flat 2D canvas at 1280x800: dusk gradients for
// the sky and sea, simple painted shapes for the rooms and the people, a gold ring for the
// hovered thing, a dialogue bar along the bottom, and the satchel strip up top. Nothing is
// loaded from the network — every pixel is drawn here.

import { VIEW, PALETTE, FONT, UI_FONT } from './config.js';
import { LINES } from './dialogue.js';
import { visibleSpots, visibleExits } from './world.js';
import { fusePanelBoxes, lensPanelBoxes, inventoryBoxes, winButtonBox } from './actions.js';
import { winSeconds } from './state.js';

/** Item icons, drawn small: what each thing in the satchel looks like. */
const ITEM_LABELS = {
  lantern: 'Lantern',
  fish: 'Silver fish',
  brassKey: 'Brass key',
  lampOil: 'Lamp oil',
  dampMatches: 'Damp matches',
  dryMatches: 'Dry matches',
  spareFuse: 'Spare fuse',
};

/** Wrap text to lines that fit `width`, in the current font. */
function wrap(ctx, text, width) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > width && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function createRenderer(canvas, rng) {
  const ctx = canvas.getContext('2d');
  canvas.width = VIEW.width;
  canvas.height = VIEW.height;

  // The night sky's stars, fixed at boot from the seeded random: the same seed, same sky.
  const stars = [];
  for (let i = 0; i < 70; i += 1) {
    stars.push({ x: rng() * 1280, y: rng() * 300, r: 0.6 + rng() * 1.4, phase: rng() * 6.28 });
  }
  // The sea's wave lines, fixed at boot: the same seed, the same sea.
  const waves = [];
  for (let i = 0; i < 9; i += 1) {
    waves.push({ y: 500 + i * 16, phase: rng() * 6.28, speed: 0.4 + rng() * 0.5 });
  }

  function sky(time) {
    const g = ctx.createLinearGradient(0, 0, 0, 520);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 520);
    for (const s of stars) {
      const tw = 0.45 + 0.55 * Math.sin(time * 0.9 + s.phase);
      ctx.globalAlpha = tw;
      ctx.fillStyle = '#e8ecff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function sea(time) {
    ctx.fillStyle = PALETTE.sea;
    ctx.fillRect(0, 470, 1280, 170);
    ctx.strokeStyle = PALETTE.seaLight;
    ctx.lineWidth = 2;
    for (const w of waves) {
      ctx.beginPath();
      for (let x = 0; x <= 1280; x += 32) {
        const y = w.y + Math.sin(x * 0.012 + time * w.speed + w.phase) * 4;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  function drawSteamer() {
    ctx.fillStyle = '#141824';
    ctx.fillRect(200, 300, 210, 26);
    ctx.fillRect(250, 270, 20, 30);
    ctx.fillRect(300, 282, 14, 18);
    ctx.fillStyle = '#e8c87a';
    for (let i = 0; i < 6; i += 1) ctx.fillRect(215 + i * 30, 308, 10, 8);
  }

  function drawJettyLighthouse(lit) {
    ctx.fillStyle = PALETTE.rock;
    ctx.beginPath();
    ctx.moveTo(990, 640);
    ctx.lineTo(1030, 430);
    ctx.lineTo(1110, 430);
    ctx.lineTo(1150, 640);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a3f55';
    ctx.fillRect(1022, 380, 96, 52);
    if (lit) {
      ctx.fillStyle = '#ffd97a';
      ctx.beginPath();
      ctx.arc(1070, 406, 16, 0, 6.2832);
      ctx.fill();
    } else {
      ctx.fillStyle = '#20242f';
      ctx.beginPath();
      ctx.arc(1070, 406, 16, 0, 6.2832);
      ctx.fill();
    }
  }

  function drawJettyBoards() {
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, 600, 1280, 200);
    ctx.strokeStyle = '#3a2716';
    ctx.lineWidth = 2;
    for (let x = 0; x < 1280; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 600);
      ctx.lineTo(x, 800);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 660);
    ctx.lineTo(1280, 660);
    ctx.stroke();
  }

  function drawTobin(time) {
    const bob = Math.sin(time * 1.1) * 2;
    ctx.fillStyle = PALETTE.tobinCoat;
    ctx.beginPath();
    ctx.moveTo(855, 640);
    ctx.lineTo(875, 510 + bob);
    ctx.lineTo(915, 510 + bob);
    ctx.lineTo(935, 640);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c9a06a';
    ctx.beginPath();
    ctx.arc(895, 492 + bob, 17, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#5d4a68';
    ctx.beginPath();
    ctx.arc(895, 480 + bob, 19, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#3a2f42';
    ctx.fillRect(880, 474 + bob, 30, 8);
  }

  function drawGull(time, traded) {
    if (traded) return;
    const bob = Math.sin(time * 2.2) * 3;
    ctx.fillStyle = '#4e3421';
    ctx.fillRect(425, 500, 10, 60);
    ctx.fillRect(405, 495, 50, 10);
    ctx.fillStyle = PALETTE.gull;
    ctx.beginPath();
    ctx.ellipse(432, 460 + bob, 26, 18, 0, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(452, 442 + bob, 11, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#e8a13a';
    ctx.beginPath();
    ctx.moveTo(461, 440 + bob);
    ctx.lineTo(476, 445 + bob);
    ctx.lineTo(461, 449 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(424, 472 + bob, 6, 0, 6.2832);
    ctx.fill();
  }

  function drawCreel(taken) {
    ctx.fillStyle = '#7a5a34';
    ctx.beginPath();
    ctx.moveTo(595, 640);
    ctx.lineTo(605, 580);
    ctx.lineTo(675, 580);
    ctx.lineTo(685, 640);
    ctx.closePath();
    ctx.fill();
    if (!taken) {
      ctx.fillStyle = '#b8c4cc';
      ctx.beginPath();
      ctx.ellipse(640, 578, 26, 8, 0, 0, 6.2832);
      ctx.fill();
    }
  }

  function drawRowboat() {
    ctx.fillStyle = '#c9a06a';
    ctx.beginPath();
    ctx.moveTo(700, 620);
    ctx.lineTo(850, 620);
    ctx.lineTo(830, 648);
    ctx.lineTo(720, 648);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#4e3421';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#4e3421';
    ctx.fillRect(730, 630, 90, 5);
  }

  function drawCottage() {
    ctx.fillStyle = PALETTE.cottageWall;
    ctx.fillRect(0, 0, 1280, 640);
    ctx.fillStyle = PALETTE.cottageFloor;
    ctx.fillRect(0, 640, 1280, 160);
    ctx.strokeStyle = '#6b4f33';
    ctx.lineWidth = 2;
    for (let x = 0; x < 1280; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 640);
      ctx.stroke();
    }
    // A round window on the wall, dusk still in it, and a framed chart beside it.
    const wg = ctx.createLinearGradient(880, 135, 880, 245);
    wg.addColorStop(0, '#2c2f55');
    wg.addColorStop(0.6, '#c96a3f');
    wg.addColorStop(1, '#e8a13a');
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.arc(880, 190, 55, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = '#3a2f42';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(880, 190, 55, 0, 6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(880, 135);
    ctx.lineTo(880, 245);
    ctx.moveTo(825, 190);
    ctx.lineTo(935, 190);
    ctx.stroke();
    ctx.fillStyle = '#f2ead8';
    ctx.fillRect(400, 140, 90, 110);
    ctx.strokeStyle = '#3a2f42';
    ctx.lineWidth = 4;
    ctx.strokeRect(400, 140, 90, 110);
    ctx.strokeStyle = '#2c2f55';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(410, 230);
    ctx.lineTo(440, 180);
    ctx.lineTo(465, 215);
    ctx.lineTo(480, 190);
    ctx.stroke();
  }

  function drawStove(time) {
    const flick = 0.75 + 0.25 * Math.sin(time * 7);
    ctx.fillStyle = '#2c2f3d';
    ctx.fillRect(140, 470, 130, 170);
    ctx.fillStyle = '#e8722a';
    ctx.globalAlpha = flick;
    ctx.beginPath();
    ctx.arc(205, 590, 26, 0, 6.2832);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath();
    ctx.arc(205, 590, 12, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = '#1d1a26';
    ctx.lineWidth = 4;
    ctx.strokeRect(140, 470, 130, 170);
  }

  function drawCat(time) {
    const tail = Math.sin(time * 1.4) * 6;
    ctx.fillStyle = '#d08a3e';
    ctx.beginPath();
    ctx.ellipse(365, 705, 34, 20, 0, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(392, 685, 14, 0, 6.2832);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(384, 675);
    ctx.lineTo(388, 663);
    ctx.lineTo(394, 675);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(396, 675);
    ctx.lineTo(402, 663);
    ctx.lineTo(406, 675);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a5a20';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(352, 690);
    ctx.lineTo(352, 716);
    ctx.moveTo(365, 688);
    ctx.lineTo(365, 720);
    ctx.moveTo(378, 690);
    ctx.lineTo(378, 716);
    ctx.stroke();
    ctx.strokeStyle = '#d08a3e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(332, 701);
    ctx.quadraticCurveTo(310, 685 + tail, 322, 665);
    ctx.stroke();
  }

  function drawTable(diaryRead) {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(550, 560, 200, 18);
    ctx.fillRect(570, 578, 14, 62);
    ctx.fillRect(716, 578, 14, 62);
    ctx.fillStyle = '#f2ead8';
    ctx.save();
    ctx.translate(640, 540);
    ctx.rotate(-0.06);
    ctx.fillRect(-42, -26, 84, 52);
    ctx.restore();
    ctx.strokeStyle = '#3a3f55';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i += 1) {
      ctx.beginPath();
      ctx.moveTo(606, 522 + i * 9);
      ctx.lineTo(674, 522 + i * 9);
      ctx.stroke();
    }
    ctx.fillStyle = '#7a6a58';
    ctx.beginPath();
    ctx.arc(710, 545, 12, 0, 6.2832);
    ctx.fill();
  }

  function drawCupboard(open) {
    ctx.fillStyle = '#5d4128';
    ctx.fillRect(990, 380, 150, 260);
    ctx.strokeStyle = '#3a2716';
    ctx.lineWidth = 3;
    ctx.strokeRect(990, 380, 150, 260);
    ctx.beginPath();
    ctx.moveTo(1065, 380);
    ctx.lineTo(1065, 640);
    ctx.stroke();
    if (open) {
      ctx.fillStyle = '#1d1a26';
      ctx.fillRect(1000, 400, 130, 110);
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(1010, 430, 40, 50);
      ctx.fillStyle = '#e8e4da';
      ctx.fillRect(1075, 435, 34, 44);
    } else {
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(1065, 510, 9, 0, 6.2832);
      ctx.fill();
    }
  }

  function drawStair() {
    ctx.fillStyle = PALETTE.stairWall;
    ctx.fillRect(0, 0, 1280, 640);
    ctx.fillStyle = '#2a2e40';
    ctx.fillRect(0, 640, 1280, 160);
    ctx.strokeStyle = '#23263a';
    ctx.lineWidth = 3;
    for (let i = 0; i < 7; i += 1) {
      const y = 120 + i * 74;
      ctx.beginPath();
      ctx.moveTo(120, y);
      ctx.lineTo(1160, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#31406b';
    ctx.fillRect(650, 310, 160, 180);
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.arc(730, 360, 22, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#c97e4a';
    ctx.fillRect(650, 460, 160, 30);
  }

  function drawDrawer(spareTaken) {
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(255, 530, 120, 80);
    ctx.strokeStyle = '#3a2716';
    ctx.lineWidth = 3;
    ctx.strokeRect(255, 530, 120, 80);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(315, 570, 8, 0, 6.2832);
    ctx.fill();
    if (!spareTaken) {
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(300, 545, 30, 12);
    }
  }

  function drawLampRoom(state, time) {
    const f = state.flags;
    ctx.fillStyle = PALETTE.lampWall;
    ctx.fillRect(0, 0, 1280, 640);
    ctx.fillStyle = '#33291f';
    ctx.fillRect(0, 640, 1280, 160);
    // The great window: the sea beyond, and the beam when the lamp burns.
    ctx.fillStyle = '#232c4a';
    ctx.beginPath();
    ctx.arc(640, 330, 190, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(640, 330, 190, 0, 6.2832);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(640, 140);
    ctx.lineTo(640, 520);
    ctx.moveTo(450, 330);
    ctx.lineTo(830, 330);
    ctx.stroke();
    if (f.lampLit) {
      const g = ctx.createLinearGradient(640, 330, 1280, 330);
      g.addColorStop(0, 'rgba(255, 217, 122, 0.55)');
      g.addColorStop(1, 'rgba(255, 217, 122, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(640, 300);
      ctx.lineTo(1280, 180);
      ctx.lineTo(1280, 480);
      ctx.lineTo(640, 360);
      ctx.closePath();
      ctx.fill();
    }
    drawLamp(f.lampLit, f.oilFilled, time);
    drawPrisms(state);
    drawFuseBox(f);
    drawCrank();
  }

  function drawLamp(lit, filled, time) {
    const flick = lit ? 0.85 + 0.15 * Math.sin(time * 9) : 1;
    ctx.fillStyle = '#2c2f3d';
    ctx.fillRect(620, 560, 40, 80);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(580, 520, 120, 44);
    ctx.fillStyle = lit ? '#ffd97a' : '#9fb6bd';
    ctx.globalAlpha = flick;
    ctx.beginPath();
    ctx.arc(640, 470, 52, 0, 6.2832);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(640, 470, 52, 0, 6.2832);
    ctx.stroke();
    if (lit) {
      ctx.fillStyle = 'rgba(255, 217, 122, 0.25)';
      ctx.beginPath();
      ctx.arc(640, 470, 110, 0, 6.2832);
      ctx.fill();
    }
    if (!filled) {
      ctx.fillStyle = '#f2ead8';
      ctx.font = '14px ' + UI_FONT;
      ctx.fillText('empty', 618, 600);
    }
  }

  function drawPrisms(state) {
    const f = state.flags;
    const spots = [
      { x: 505, y: 295 },
      { x: 645, y: 275 },
      { x: 785, y: 295 },
    ];
    for (let i = 0; i < 3; i += 1) {
      const p = spots[i];
      const angle = (f.prisms[i] * Math.PI) / 2;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(angle);
      ctx.fillStyle = f.powerOn ? PALETTE.glass : '#6b7a82';
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.lineTo(30, 26);
      ctx.lineTo(-30, 26);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3a4a52';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = '#f2ead8';
      ctx.font = '13px ' + UI_FONT;
      ctx.fillText(String(f.prisms[i]), p.x - 4, p.y + 52);
    }
  }

  function drawFuseBox(f) {
    ctx.fillStyle = '#2c2f3d';
    ctx.fillRect(140, 340, 110, 170);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(140, 340, 110, 170);
    const colors = ['#c0392b', '#2471a3', '#1e8449'];
    for (let i = 0; i < 3; i += 1) {
      ctx.fillStyle = colors[i];
      ctx.beginPath();
      ctx.arc(168 + i * 27, 400, 12, 0, 6.2832);
      ctx.fill();
      if (f.powerOn || f.fusePressed.length > i) {
        ctx.fillStyle = '#ffd97a';
        ctx.beginPath();
        ctx.arc(168 + i * 27, 400, 5, 0, 6.2832);
        ctx.fill();
      }
    }
    ctx.fillStyle = f.powerOn ? '#7ee2a0' : f.fuseBlown ? '#e5534b' : '#8b93a3';
    ctx.beginPath();
    ctx.arc(195, 460, 9, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#f2ead8';
    ctx.font = '13px ' + UI_FONT;
    ctx.fillText(f.powerOn ? 'POWER' : f.fuseBlown ? 'BLOWN' : 'FUSES', 160, 490);
  }

  function drawCrank() {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(1070, 540, 34, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = '#7a5a1a';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(1070, 540);
    ctx.lineTo(1110, 500);
    ctx.stroke();
    ctx.fillStyle = '#2c2f3d';
    ctx.fillRect(1052, 574, 36, 66);
  }

  function drawWren(state, time) {
    const w = state.wren;
    const bob = w.walking ? Math.sin(time * 10) * 3 : Math.sin(time * 1.6) * 1.5;
    const x = w.x;
    const y = VIEW.groundY;
    ctx.save();
    ctx.translate(x, y + bob * 0.3);
    ctx.scale(w.facing, 1);
    // The lantern's light pools around her boots.
    const glow = ctx.createRadialGradient(0, -20, 4, 0, -20, 90);
    glow.addColorStop(0, 'rgba(255, 217, 122, 0.30)');
    glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -20, 90, 0, 6.2832);
    ctx.fill();
    // Cloak, hood, and the lantern in her hand.
    ctx.fillStyle = PALETTE.wrenCloak;
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.lineTo(-10, -48);
    ctx.lineTo(10, -48);
    ctx.lineTo(17, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wrenHood;
    ctx.beginPath();
    ctx.arc(0, -56, 13, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#1d1a26';
    ctx.beginPath();
    ctx.arc(4, -55, 8, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = '#ffd97a';
    ctx.fillRect(14, -30, 10, 14);
    ctx.strokeStyle = '#7a5a1a';
    ctx.lineWidth = 2;
    ctx.strokeRect(14, -30, 10, 14);
    ctx.restore();
  }

  function drawHover(state) {
    const hover = state.hover;
    if (!hover) return;
    ctx.strokeStyle = PALETTE.hover;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(hover.x + hover.w / 2, hover.y + hover.h / 2, hover.w / 2 + 8, hover.h / 2 + 8, 0, 0, 6.2832);
    ctx.stroke();
    ctx.font = '17px ' + UI_FONT;
    const label = hover.label;
    const tw = ctx.measureText(label).width;
    const lx = Math.max(8, Math.min(1280 - tw - 28, state.mouse.x + 14));
    const ly = Math.max(8, state.mouse.y - 30);
    ctx.fillStyle = 'rgba(29, 26, 38, 0.9)';
    ctx.fillRect(lx - 8, ly - 20, tw + 16, 28);
    ctx.fillStyle = PALETTE.hover;
    ctx.fillText(label, lx, ly);
  }

  function drawItemIcon(ctx2, item, x, y) {
    ctx2.save();
    ctx2.translate(x, y);
    if (item === 'lantern') {
      ctx2.fillStyle = '#ffd97a';
      ctx2.fillRect(-7, -14, 14, 20);
      ctx2.strokeStyle = '#7a5a1a';
      ctx2.lineWidth = 2;
      ctx2.strokeRect(-7, -14, 14, 20);
      ctx2.beginPath();
      ctx2.arc(0, -18, 5, Math.PI, 0);
      ctx2.stroke();
    } else if (item === 'fish') {
      ctx2.fillStyle = '#b8c4cc';
      ctx2.beginPath();
      ctx2.ellipse(0, 0, 18, 8, 0, 0, 6.2832);
      ctx2.fill();
      ctx2.beginPath();
      ctx2.moveTo(16, 0);
      ctx2.lineTo(26, -8);
      ctx2.lineTo(26, 8);
      ctx2.closePath();
      ctx2.fill();
    } else if (item === 'brassKey') {
      ctx2.strokeStyle = PALETTE.brass;
      ctx2.lineWidth = 4;
      ctx2.beginPath();
      ctx2.arc(-8, 0, 8, 0, 6.2832);
      ctx2.stroke();
      ctx2.beginPath();
      ctx2.moveTo(0, 0);
      ctx2.lineTo(20, 0);
      ctx2.moveTo(14, 0);
      ctx2.lineTo(14, 8);
      ctx2.moveTo(20, 0);
      ctx2.lineTo(20, 8);
      ctx2.stroke();
    } else if (item === 'lampOil') {
      ctx2.fillStyle = PALETTE.brass;
      ctx2.fillRect(-12, -8, 24, 18);
      ctx2.fillRect(-4, -18, 8, 10);
    } else if (item === 'dampMatches' || item === 'dryMatches') {
      ctx2.fillStyle = item === 'dryMatches' ? '#e8e4da' : '#7a8a92';
      ctx2.fillRect(-14, -10, 28, 20);
      ctx2.strokeStyle = '#c0392b';
      ctx2.lineWidth = 3;
      ctx2.beginPath();
      ctx2.moveTo(-8, -10);
      ctx2.lineTo(-8, 10);
      ctx2.moveTo(0, -10);
      ctx2.lineTo(0, 10);
      ctx2.moveTo(8, -10);
      ctx2.lineTo(8, 10);
      ctx2.stroke();
    } else if (item === 'spareFuse') {
      ctx2.fillStyle = '#d9a441';
      ctx2.fillRect(-6, -16, 12, 32);
      ctx2.fillStyle = '#8b93a3';
      ctx2.fillRect(-6, -16, 12, 6);
      ctx2.fillRect(-6, 10, 12, 6);
    }
    ctx2.restore();
  }

  function drawInventory(state) {
    const boxes = inventoryBoxes(state);
    ctx.font = '15px ' + UI_FONT;
    for (const box of boxes) {
      ctx.fillStyle = state.held === box.item ? 'rgba(217, 164, 65, 0.35)' : 'rgba(29, 26, 38, 0.75)';
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.strokeStyle = state.held === box.item ? PALETTE.hover : '#6b6252';
      ctx.lineWidth = state.held === box.item ? 3 : 2;
      ctx.strokeRect(box.x, box.y, box.w, box.h);
      drawItemIcon(ctx, box.item, box.x + 40, box.y + 34);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '13px ' + UI_FONT;
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_LABELS[box.item] ?? box.item, box.x + 40, box.y + 68);
      ctx.textAlign = 'left';
    }
    if (state.held) {
      ctx.fillStyle = PALETTE.hover;
      ctx.font = '15px ' + UI_FONT;
      ctx.fillText('In hand: ' + (ITEM_LABELS[state.held] ?? state.held), 24, 60);
    }
  }

  function drawDialogue(state) {
    const d = state.dialogue;
    if (!d) return;
    ctx.fillStyle = 'rgba(29, 26, 38, 0.92)';
    ctx.fillRect(40, 668, 1200, 112);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 668, 1200, 112);
    ctx.fillStyle = PALETTE.brass;
    ctx.font = 'bold 17px ' + UI_FONT;
    ctx.fillText(d.who, 64, 700);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '19px ' + FONT;
    const lines = wrap(ctx, d.text, 1150);
    lines.slice(0, 3).forEach((line, i) => {
      ctx.fillText(line, 64, 728 + i * 24);
    });
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '14px ' + UI_FONT;
    ctx.fillText('click to continue', 1120, 768);
  }

  function drawFusePanel(state) {
    const boxes = fusePanelBoxes();
    ctx.fillStyle = 'rgba(10, 8, 16, 0.72)';
    ctx.fillRect(0, 0, 1280, 800);
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(400, 220, 480, 340);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.strokeRect(400, 220, 480, 340);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 24px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('The Fuse Box', 640, 268);
    ctx.font = '16px ' + UI_FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText("Marlow's order: red, then blue, then green", 640, 300);
    ctx.textAlign = 'left';
    const colors = ['red', 'blue', 'green'];
    const fills = ['#c0392b', '#2471a3', '#1e8449'];
    for (let i = 0; i < 3; i += 1) {
      const b = boxes[colors[i]];
      const pressed = state.flags.fusePressed.length > i;
      ctx.fillStyle = fills[i];
      ctx.beginPath();
      ctx.arc(b.x + b.w / 2, b.y + b.h / 2, 46, 0, 6.2832);
      ctx.fill();
      if (pressed) {
        ctx.fillStyle = '#ffd97a';
        ctx.beginPath();
        ctx.arc(b.x + b.w / 2, b.y + b.h / 2, 16, 0, 6.2832);
        ctx.fill();
      }
      ctx.fillStyle = PALETTE.text;
      ctx.font = '16px ' + UI_FONT;
      ctx.textAlign = 'center';
      ctx.fillText(colors[i], b.x + b.w / 2, b.y + b.h + 24);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = '#3a3348';
    ctx.fillRect(boxes.close.x, boxes.close.y, boxes.close.w, boxes.close.h);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxes.close.x, boxes.close.y, boxes.close.w, boxes.close.h);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '18px ' + UI_FONT;
    ctx.textAlign = 'center';
    ctx.fillText('Close', 640, boxes.close.y + 37);
    ctx.textAlign = 'left';
  }

  function drawLensPanel(state) {
    const boxes = lensPanelBoxes();
    ctx.fillStyle = 'rgba(10, 8, 16, 0.72)';
    ctx.fillRect(0, 0, 1280, 800);
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(380, 200, 520, 380);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 3;
    ctx.strokeRect(380, 200, 520, 380);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 24px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('The Lens Prisms', 640, 248);
    ctx.font = '16px ' + UI_FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Click a prism to turn it sunwise — one, three, two', 640, 280);
    ctx.textAlign = 'left';
    for (let i = 0; i < 3; i += 1) {
      const b = boxes.prisms[i];
      const angle = (state.flags.prisms[i] * Math.PI) / 2;
      ctx.save();
      ctx.translate(b.x + b.w / 2, b.y + b.h / 2 - 10);
      ctx.rotate(angle);
      ctx.fillStyle = PALETTE.glass;
      ctx.beginPath();
      ctx.moveTo(0, -52);
      ctx.lineTo(44, 38);
      ctx.lineTo(-44, 38);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3a4a52';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = PALETTE.text;
      ctx.font = '16px ' + UI_FONT;
      ctx.textAlign = 'center';
      ctx.fillText(String(state.flags.prisms[i]), b.x + b.w / 2, b.y + b.h - 6);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = '#3a3348';
    ctx.fillRect(boxes.close.x, boxes.close.y, boxes.close.w, boxes.close.h);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxes.close.x, boxes.close.y, boxes.close.w, boxes.close.h);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '18px ' + UI_FONT;
    ctx.textAlign = 'center';
    ctx.fillText('Close', 640, boxes.close.y + 37);
    ctx.textAlign = 'left';
  }

  function drawWin(state) {
    ctx.fillStyle = 'rgba(10, 8, 16, 0.82)';
    ctx.fillRect(0, 0, 1280, 800);
    ctx.fillStyle = PALETTE.brass;
    ctx.font = 'bold 54px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText(LINES.winTitle, 640, 300);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '21px ' + FONT;
    const lines = wrap(ctx, LINES.winText, 860);
    lines.forEach((line, i) => {
      ctx.fillText(line, 640, 360 + i * 30);
    });
    ctx.font = '18px ' + UI_FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`Night done in ${winSeconds(state)} seconds · ${state.clicks} clicks`, 640, 520);
    const b = winButtonBox();
    ctx.fillStyle = '#3a3348';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '19px ' + UI_FONT;
    ctx.fillText('Play again', 640, b.y + 39);
    ctx.textAlign = 'left';
  }

  function drawSceneName(state) {
    const names = { jetty: 'The Jetty', cottage: "The Keeper's Cottage", stair: 'The Tower Stair', lamp: 'The Lamp Room' };
    ctx.fillStyle = 'rgba(29, 26, 38, 0.72)';
    ctx.fillRect(16, 16, 300, 40);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 19px ' + FONT;
    ctx.fillText(names[state.scene] ?? state.scene, 30, 43);
  }

  function drawDrying(state) {
    if (state.flags.matchesDrying <= 0) return;
    ctx.fillStyle = 'rgba(29, 26, 38, 0.85)';
    ctx.fillRect(480, 120, 320, 44);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.strokeRect(480, 120, 320, 44);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '16px ' + UI_FONT;
    ctx.textAlign = 'center';
    ctx.fillText(`Drying the matches… ${Math.ceil(state.flags.matchesDrying)}s`, 640, 148);
    ctx.textAlign = 'left';
  }

  function draw(state) {
    const time = state.steps / 60;
    const f = state.flags;
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    if (state.scene === 'jetty') {
      sky(time);
      sea(time);
      drawSteamer();
      drawJettyLighthouse(f.lampLit);
      drawJettyBoards();
      drawGull(time, f.gullTraded);
      drawCreel(f.fishTaken);
      drawRowboat();
      drawTobin(time);
    } else if (state.scene === 'cottage') {
      drawCottage();
      drawStove(time);
      drawCat(time);
      drawTable(f.diaryRead);
      drawCupboard(f.cupboardOpen);
      // The cottage door and the tower stairs read as exits.
      ctx.fillStyle = '#1d1a26';
      ctx.fillRect(28, 480, 74, 160);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 480, 74, 160);
      ctx.fillStyle = '#1d1a26';
      ctx.fillRect(1168, 480, 84, 160);
      ctx.strokeStyle = PALETTE.brass;
      ctx.strokeRect(1168, 480, 84, 160);
    } else if (state.scene === 'stair') {
      drawStair();
      drawDrawer(f.spareFuseTaken);
      ctx.fillStyle = '#1d1a26';
      ctx.fillRect(28, 480, 74, 160);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 480, 74, 160);
      ctx.fillStyle = '#1d1a26';
      ctx.fillRect(1168, 480, 84, 160);
      ctx.strokeStyle = PALETTE.brass;
      ctx.strokeRect(1168, 480, 84, 160);
    } else {
      drawLampRoom(state, time);
      ctx.fillStyle = '#1d1a26';
      ctx.fillRect(28, 480, 74, 160);
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 3;
      ctx.strokeRect(28, 480, 74, 160);
    }
    drawWren(state, time);
    drawHover(state);
    drawSceneName(state);
    drawInventory(state);
    drawDrying(state);
    drawDialogue(state);
    if (state.panel === 'fuse') drawFusePanel(state);
    else if (state.panel === 'lens') drawLensPanel(state);
    if (f.won) drawWin(state);
  }

  return { draw, drawItemIcon };
}
