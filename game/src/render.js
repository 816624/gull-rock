// Render: everything the player sees, painted on one canvas in the
// 1280x800 view. Backgrounds are drawn with a clear focal point in each
// scene, the character reads by silhouette (a yellow oilskin against dusk
// blue), and every usable hotspot carries a small sparkle so it looks
// usable before the cursor ever reaches it.
import { BAR, DIARY_PANEL, FUSE_ORDER, FUSE_PANEL, INVENTORY, PALETTE, SCENE, SCENE_NAMES, STRIP, VIEW } from './config.js';
import { SCENES, spotRect, spotVisible } from './world.js';
import { DIARY_PAGES } from './dialogue.js';
import { ITEMS } from './state.js';
import { beamLinedUp } from './puzzles.js';
import { waveAt } from './random.js';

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

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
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

function sparkle(ctx, x, y, t, size = 5) {
  const pulse = 0.5 + 0.5 * Math.sin(t * 3 + x);
  ctx.save();
  ctx.globalAlpha = 0.45 + 0.5 * pulse;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size * 0.35, y - size * 0.35);
  ctx.lineTo(x + size, y);
  ctx.lineTo(x + size * 0.35, y + size * 0.35);
  ctx.lineTo(x, y + size);
  ctx.lineTo(x - size * 0.35, y + size * 0.35);
  ctx.lineTo(x - size, y);
  ctx.lineTo(x - size * 0.35, y - size * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Wren, the apprentice keeper: yellow oilskin, sou'wester hat, dark boots.
// She reads by silhouette at a glance, even small.
function drawWren(ctx, x, y, face, bob, walking) {
  const lift = walking ? Math.abs(Math.sin(bob)) * 3 : 0;
  const legSwing = walking ? Math.sin(bob) * 5 : 0;
  ctx.save();
  ctx.translate(x, y - lift);
  // Legs and boots.
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(-9 + legSwing, -26, 7, 24);
  ctx.fillRect(2 - legSwing, -26, 7, 24);
  ctx.fillStyle = '#1d1813';
  ctx.fillRect(-11 + legSwing, -4, 11, 5);
  ctx.fillRect(0 - legSwing, -4, 11, 5);
  // Oilskin coat, flared.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(-13, -58);
  ctx.lineTo(13, -58);
  ctx.lineTo(19, -22);
  ctx.lineTo(-19, -22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a52e';
  ctx.fillRect(-19, -26, 38, 4);
  // Arms.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.fillRect(-20, -56, 7, 26);
  ctx.fillRect(13, -56, 7, 26);
  // Head and hat.
  ctx.fillStyle = PALETTE.wrenSkin;
  ctx.beginPath();
  ctx.arc(0, -68, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.arc(0, -72, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-14, -74, 28, 4);
  ctx.fillStyle = PALETTE.wrenHair;
  ctx.fillRect(face > 0 ? 6 : -12, -66, 6, 8);
  ctx.restore();
}

// Tobin the ferryman: broad blue coat, white beard, flat cap.
function drawTobin(ctx, x, y, t) {
  const sway = Math.sin(t * 0.8) * 1.5;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.fillStyle = '#23282e';
  ctx.fillRect(-10, -28, 8, 26);
  ctx.fillRect(2, -28, 8, 26);
  ctx.fillStyle = '#33506e';
  ctx.beginPath();
  ctx.moveTo(-16, -62);
  ctx.lineTo(16, -62);
  ctx.lineTo(21, -24);
  ctx.lineTo(-21, -24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(0, -72, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e4da';
  ctx.beginPath();
  ctx.moveTo(-9, -66);
  ctx.lineTo(9, -66);
  ctx.lineTo(5, -50);
  ctx.lineTo(-5, -50);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c3a2c';
  ctx.beginPath();
  ctx.arc(0, -78, 11, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-14, -80, 28, 4);
  ctx.restore();
}

// The gull, perched on her nest post, head cocked.
function drawGull(ctx, x, y, t, fed) {
  const bob = Math.sin(t * 2.2) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#e9e7df';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 13, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(20, -12, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a83c';
  ctx.beginPath();
  ctx.moveTo(27, -13);
  ctx.lineTo(36, -10);
  ctx.lineTo(27, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#20242c';
  ctx.beginPath();
  ctx.arc(22, -14, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a7a5a';
  ctx.beginPath();
  ctx.ellipse(-4, 10, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!fed) {
    ctx.fillStyle = '#c9a52e';
    ctx.beginPath();
    ctx.arc(-14, 4, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSea(ctx, t, top, bottom) {
  const grad = ctx.createLinearGradient(0, top, 0, bottom);
  grad.addColorStop(0, PALETTE.sea);
  grad.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, top, VIEW.width, bottom - top);
  ctx.strokeStyle = 'rgba(200, 220, 240, 0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = top + 18 + row * 22;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 16) {
      const wy = y + waveAt(t, x + row * 90);
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  }
}

function drawSky(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, 330);
  grad.addColorStop(0, PALETTE.skyTop);
  grad.addColorStop(0.55, PALETTE.skyMid);
  grad.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, 330);
  // The low sun, sinking into the dusk.
  const sunX = 980;
  const sunY = 250;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 130);
  glow.addColorStop(0, 'rgba(255, 190, 110, 0.9)');
  glow.addColorStop(0.4, 'rgba(230, 130, 70, 0.35)');
  glow.addColorStop(1, 'rgba(230, 130, 70, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 140, sunY - 140, 280, 280);
  ctx.fillStyle = '#f7c489';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();
  // Early stars, high up.
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 24; i += 1) {
    const sx = (i * 173) % VIEW.width;
    const sy = (i * 61) % 120;
    ctx.globalAlpha = 0.25 + 0.45 * Math.abs(Math.sin(t * 0.5 + i));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return { draw };

  function draw(state, screen) {
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    if (screen === 'title') {
      drawTitle(state);
      return;
    }
    drawScene(state);
    drawTopBar(state);
    drawInventory(state);
    drawDialogue(state);
    if (state.panel === 'fuse') drawFusePanel(state);
    if (state.panel === 'diary') drawDiaryPanel(state);
    if (state.won) drawWin(state);
    drawHover(state);
  }

  function drawTitle(state) {
    drawSky(ctx, state.time);
    drawSea(ctx, state.time, 330, SCENE.bottom);
    // The lighthouse, the focal point: tall, striped, its lamp dark.
    ctx.fillStyle = '#3a3f47';
    ctx.beginPath();
    ctx.moveTo(560, 330);
    ctx.lineTo(600, 120);
    ctx.lineTo(680, 120);
    ctx.lineTo(720, 330);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8e4da';
    ctx.fillRect(588, 190, 104, 34);
    ctx.fillRect(572, 268, 136, 30);
    ctx.fillStyle = '#20242c';
    ctx.fillRect(596, 84, 88, 40);
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(606, 94, 68, 20);
    ctx.fillStyle = '#20242c';
    ctx.beginPath();
    ctx.moveTo(588, 84);
    ctx.lineTo(640, 58);
    ctx.lineTo(692, 84);
    ctx.closePath();
    ctx.fill();
    // Rocks at the tower's foot.
    ctx.fillStyle = PALETTE.rockDark;
    ctx.beginPath();
    ctx.moveTo(480, 330);
    ctx.lineTo(560, 280);
    ctx.lineTo(640, 310);
    ctx.lineTo(720, 285);
    ctx.lineTo(800, 330);
    ctx.closePath();
    ctx.fill();
    drawWren(ctx, 640, 560, 1, state.time, false);
    // Title card.
    ctx.fillStyle = 'rgba(10, 14, 22, 0.72)';
    rr(ctx, 240, 380, 800, 190, 14);
    ctx.fill();
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `bold 54px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText('The Last Light of Gull Rock', 640, 448);
    ctx.fillStyle = '#e8e4da';
    ctx.font = `20px ${SERIF}`;
    ctx.fillText('A point-and-click adventure — keep the lamp burning before midnight.', 640, 492);
    ctx.font = `18px ${SANS}`;
    ctx.fillStyle = '#b9c4d4';
    ctx.fillText('Click to begin  ·  Click a hotspot to walk there and use it  ·  M mutes', 640, 532);
    ctx.textAlign = 'left';
  }

  function drawScene(state) {
    const t = state.time;
    if (state.scene === 'jetty') drawJetty(state, t);
    else if (state.scene === 'cottage') drawCottage(state, t);
    else if (state.scene === 'stair') drawStair(state, t);
    else drawLampRoom(state, t);
    drawHotspotMarks(state);
    drawWren(ctx, state.player.x, state.player.y, state.player.face, state.player.bob, state.player.walking);
  }

  function drawJetty(state, t) {
    drawSky(ctx, t);
    drawSea(ctx, t, 330, SCENE.bottom);
    // The steamer Meridian on the horizon, the reason tonight matters:
    // a dark hull, two funnels, and a row of lit portholes.
    ctx.fillStyle = '#1d222b';
    ctx.fillRect(96, 306, 120, 16);
    ctx.beginPath();
    ctx.moveTo(88, 306);
    ctx.lineTo(224, 306);
    ctx.lineTo(214, 322);
    ctx.lineTo(98, 322);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(120, 282, 14, 24);
    ctx.fillRect(156, 282, 14, 24);
    ctx.fillStyle = '#ffd27a';
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.arc(108 + i * 18, 314, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Smoke drifting from her funnels.
    ctx.fillStyle = 'rgba(200, 200, 200, 0.25)';
    ctx.beginPath();
    ctx.ellipse(150, 268, 26, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(178, 256, 20, 6, -0.3, 0, Math.PI * 2);
    ctx.fill();
    // Rocks, well clear of the steamer's line.
    ctx.fillStyle = PALETTE.rock;
    ctx.beginPath();
    ctx.moveTo(300, 330);
    ctx.lineTo(340, 306);
    ctx.lineTo(390, 322);
    ctx.lineTo(420, 330);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1020, 330);
    ctx.lineTo(1080, 296);
    ctx.lineTo(1150, 322);
    ctx.lineTo(1200, 306);
    ctx.lineTo(1280, 330);
    ctx.closePath();
    ctx.fill();
    // The pier: planks across the lower half.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(0, 470, VIEW.width, 150);
    ctx.fillStyle = PALETTE.wood;
    for (let x = 0; x < VIEW.width; x += 64) {
      ctx.fillRect(x + 2, 472, 60, 146);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = 2;
    for (let x = 0; x < VIEW.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 470);
      ctx.lineTo(x, 620);
      ctx.stroke();
    }
    // Cottage door, right edge, warm light spilling out.
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(1210, 380, 70, 180);
    ctx.fillStyle = '#e8b34b';
    ctx.fillRect(1222, 396, 46, 148);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(1232, 420, 26, 124);
    // Gull's nest post.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(178, 340, 14, 130);
    ctx.fillStyle = '#8a7a5a';
    ctx.beginPath();
    ctx.ellipse(185, 342, 52, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    drawGull(ctx, 185, 318, t, Boolean(state.flags.gullFed));
    // Rowboat, bobbing.
    const bobY = Math.sin(t * 1.1) * 3;
    ctx.fillStyle = '#7a4a28';
    ctx.beginPath();
    ctx.moveTo(340, 540 + bobY);
    ctx.lineTo(520, 540 + bobY);
    ctx.lineTo(500, 575 + bobY);
    ctx.lineTo(360, 575 + bobY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5d3a1e';
    ctx.fillRect(400, 528 + bobY, 90, 10);
    // Lantern post.
    ctx.fillStyle = '#20242c';
    ctx.fillRect(614, 340, 10, 130);
    ctx.fillStyle = '#3a3f47';
    ctx.fillRect(600, 318, 38, 30);
    ctx.fillStyle = '#c9c2ae';
    ctx.fillRect(606, 324, 26, 18);
    // Oil drum.
    ctx.fillStyle = '#5a3a28';
    ctx.beginPath();
    ctx.ellipse(1165, 500, 42, 60, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6e4a32';
    ctx.fillRect(1123, 500, 84, 8);
    drawTobin(ctx, 900, 560, t);
  }

  function drawCottage(state, t) {
    // Plaster walls, wood floor, warm stove light.
    ctx.fillStyle = PALETTE.plasterWall;
    ctx.fillRect(0, 0, VIEW.width, 470);
    ctx.fillStyle = PALETTE.plasterDark;
    ctx.fillRect(0, 460, VIEW.width, 12);
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, 472, VIEW.width, 148);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    for (let y = 490; y < 620; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW.width, y);
      ctx.stroke();
    }
    // Window with rain and the storm sea beyond.
    ctx.fillStyle = '#1b2a4a';
    ctx.fillRect(400, 210, 150, 130);
    ctx.strokeStyle = 'rgba(180,200,230,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 8; i += 1) {
      const rx = 410 + ((i * 17 + Math.floor(t * 90)) % 130);
      const ry = 220 + ((i * 43 + Math.floor(t * 160)) % 110);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 4, ry + 12);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(392, 202, 166, 10);
    ctx.fillRect(392, 340, 166, 10);
    ctx.fillRect(392, 202, 10, 148);
    ctx.fillRect(540, 202, 10, 148);
    // Cupboard.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(150, 280, 130, 280);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(160, 292, 110, 120);
    ctx.fillRect(160, 424, 110, 124);
    ctx.fillStyle = '#e8b34b';
    ctx.beginPath();
    ctx.arc(262, 360, 6, 0, Math.PI * 2);
    ctx.fill();
    // Kitchen table.
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(560, 440, 260, 18);
    ctx.fillRect(580, 458, 14, 102);
    ctx.fillRect(786, 458, 14, 102);
    // The cat, asleep on the diary until petted.
    if (!state.flags.catPetted) {
      ctx.fillStyle = '#6b7280';
      ctx.beginPath();
      ctx.ellipse(700, 428, 46, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(742, 420, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(734, 410);
      ctx.lineTo(738, 398);
      ctx.lineTo(744, 410);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(746, 410);
      ctx.lineTo(750, 398);
      ctx.lineTo(754, 410);
      ctx.closePath();
      ctx.fill();
      // Diary corners peeking out from under the cat.
      ctx.fillStyle = PALETTE.paper;
      ctx.fillRect(664, 424, 16, 12);
      ctx.fillRect(736, 430, 14, 10);
    } else {
      // The diary, free on the table.
      ctx.fillStyle = PALETTE.paper;
      ctx.fillRect(690, 420, 70, 22);
      ctx.strokeStyle = '#8a7a5a';
      ctx.strokeRect(690, 420, 70, 22);
      ctx.beginPath();
      ctx.moveTo(725, 420);
      ctx.lineTo(725, 442);
      ctx.stroke();
      // Mackerel by the stove, tail curled.
      ctx.fillStyle = '#6b7280';
      ctx.beginPath();
      ctx.ellipse(960, 540, 34, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(990, 532, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    // Stove, banked low, its top warm.
    ctx.fillStyle = '#20242c';
    ctx.fillRect(1000, 380, 130, 180);
    ctx.fillStyle = '#3a3f47';
    ctx.fillRect(1012, 396, 106, 60);
    const glow = 0.65 + 0.3 * Math.sin(t * 2);
    ctx.fillStyle = `rgba(230, 130, 60, ${glow})`;
    ctx.fillRect(1024, 408, 82, 36);
    ctx.fillStyle = '#20242c';
    ctx.fillRect(1052, 340, 26, 40);
    if (state.flags.matchesDrying) {
      ctx.strokeStyle = 'rgba(230, 230, 230, 0.7)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i += 1) {
        const sx = 1040 + i * 18 + Math.sin(t * 3 + i) * 3;
        ctx.beginPath();
        ctx.moveTo(sx, 392);
        ctx.quadraticCurveTo(sx + 6, 372, sx, 356);
        ctx.stroke();
      }
      ctx.fillStyle = '#c94f2e';
      ctx.fillRect(1030, 386, 70, 8);
    }
    // Doors: jetty (left) and stair (right).
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(0, 380, 70, 180);
    ctx.fillStyle = '#e8b34b';
    ctx.fillRect(12, 396, 46, 148);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(1210, 380, 70, 180);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(1222, 396, 46, 148);
  }

  function drawStair(state, t) {
    ctx.fillStyle = '#4a4640';
    ctx.fillRect(0, 0, VIEW.width, 470);
    ctx.fillStyle = '#35322d';
    ctx.fillRect(0, 460, VIEW.width, 12);
    ctx.fillStyle = '#5d4128';
    ctx.fillRect(0, 472, VIEW.width, 148);
    // A rising stair, drawn as steps climbing the back wall.
    ctx.fillStyle = '#6e6a60';
    for (let i = 0; i < 7; i += 1) {
      ctx.fillRect(420 + i * 62, 440 - i * 42, 62, 42);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    for (let i = 0; i < 7; i += 1) {
      ctx.strokeRect(420 + i * 62, 440 - i * 42, 62, 42);
    }
    // Stair window.
    ctx.fillStyle = '#1b2a4a';
    ctx.fillRect(120, 220, 130, 140);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(112, 212, 146, 10);
    ctx.fillRect(112, 360, 146, 10);
    // Fuse box on the wall.
    ctx.fillStyle = '#2c313a';
    ctx.fillRect(280, 220, 130, 150);
    ctx.fillStyle = state.flags.powerOn ? '#3f6e4a' : '#4a3a2a';
    ctx.fillRect(292, 232, 106, 126);
    ctx.fillStyle = '#e8e4da';
    ctx.font = `bold 13px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('FUSES', 345, 252);
    ctx.textAlign = 'left';
    const cols = ['red', 'blue', 'green'];
    const colFill = { red: '#c94f2e', blue: '#3e6ec9', green: '#4a9e5a' };
    cols.forEach((c, i) => {
      const on = state.fuse.thrown.includes(c);
      ctx.fillStyle = on ? colFill[c] : '#5a5a5a';
      ctx.fillRect(300 + i * 36, 268, 26, 46);
      ctx.fillStyle = '#20242c';
      ctx.fillRect(308 + i * 36, 268, 10, 14);
    });
    if (state.fuse.blown) {
      ctx.fillStyle = '#c94f2e';
      ctx.font = `bold 13px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText('BLOWN', 345, 340);
      ctx.textAlign = 'left';
    }
    // The drawer.
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(600, 400, 130, 90);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(610, 412, 110, 66);
    ctx.fillStyle = '#e8b34b';
    ctx.beginPath();
    ctx.arc(665, 445, 6, 0, Math.PI * 2);
    ctx.fill();
    // Marlow's portrait.
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(920, 200, 110, 140);
    ctx.fillStyle = '#c9b896';
    ctx.fillRect(928, 208, 94, 124);
    ctx.fillStyle = '#3a3f47';
    ctx.beginPath();
    ctx.arc(975, 252, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#33506e';
    ctx.fillRect(950, 272, 50, 52);
    ctx.fillStyle = '#e8e4da';
    ctx.beginPath();
    ctx.moveTo(962, 262);
    ctx.lineTo(988, 262);
    ctx.lineTo(982, 286);
    ctx.lineTo(968, 286);
    ctx.closePath();
    ctx.fill();
    // Doors: cottage (left) and lamp room (right).
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(0, 380, 70, 180);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(12, 396, 46, 148);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(1210, 380, 70, 180);
    ctx.fillStyle = '#e8b34b';
    ctx.fillRect(1222, 396, 46, 148);
  }

  function drawLampRoom(state, t) {
    const lit = Boolean(state.flags.lampLit);
    const aligned = beamLinedUp(state);
    // Dark tower top, lit only by the lamp when it burns.
    const grad = ctx.createLinearGradient(0, 0, 0, 470);
    grad.addColorStop(0, lit ? '#5a4a30' : '#232a38');
    grad.addColorStop(1, lit ? '#3a3222' : '#161c26');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW.width, 470);
    ctx.fillStyle = '#2c2620';
    ctx.fillRect(0, 460, VIEW.width, 12);
    ctx.fillStyle = '#4a3826';
    ctx.fillRect(0, 472, VIEW.width, 148);
    // The great window, facing the sea.
    ctx.fillStyle = '#101826';
    ctx.fillRect(1140, 220, 120, 160);
    ctx.strokeStyle = 'rgba(150,180,220,0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const rx = 1150 + ((i * 23 + Math.floor(t * 120)) % 100);
      const ry = 230 + ((i * 37 + Math.floor(t * 200)) % 130);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 3, ry + 10);
      ctx.stroke();
    }
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(1132, 212, 136, 10);
    ctx.fillRect(1132, 380, 136, 10);
    // The beam, when the lamp burns and the prisms line it up.
    if (lit) {
      const lampX = 430;
      const lampY = 300;
      const glow = ctx.createRadialGradient(lampX, lampY, 10, lampX, lampY, 220);
      glow.addColorStop(0, 'rgba(255, 210, 122, 0.55)');
      glow.addColorStop(1, 'rgba(255, 210, 122, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(lampX - 230, lampY - 230, 460, 460);
    }
    drawBeam(state, t);
    // The great lamp: brass, glass, and a wick that burns when lit.
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(400, 440, 60, 20);
    ctx.fillRect(372, 380, 116, 60);
    ctx.fillStyle = lit ? PALETTE.lampHot : '#9aa4b0';
    ctx.beginPath();
    ctx.ellipse(430, 330, 52, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6238';
    ctx.fillRect(396, 252, 68, 16);
    ctx.fillRect(418, 232, 24, 22);
    if (lit) {
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath();
      ctx.ellipse(430, 330, 14, 26 + Math.sin(t * 6) * 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // The three prisms, each a turning diamond.
    const prismPos = [[645, 365], [845, 315], [1035, 345]];
    prismPos.forEach(([px, py], i) => {
      const angle = (state.prisms[i] * Math.PI) / 2;
      const good = state.prisms[i] === [1, 3, 2][i];
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.fillStyle = good ? '#bfe3ff' : '#7fa8c9';
      ctx.beginPath();
      ctx.moveTo(0, -26);
      ctx.lineTo(22, 0);
      ctx.lineTo(0, 26);
      ctx.lineTo(-22, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#3a4a5f';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      // A small brass stand under each prism.
      ctx.fillStyle = '#8a6238';
      ctx.fillRect(px - 4, py + 26, 8, 30);
      ctx.fillRect(px - 16, py + 56, 32, 6);
    });
    // The lens crank.
    ctx.fillStyle = '#5a3a28';
    ctx.beginPath();
    ctx.arc(235, 500, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a6238';
    ctx.beginPath();
    ctx.arc(235, 500, 12, 0, Math.PI * 2);
    ctx.fill();
    const crankAngle = state.won ? t * 2 : 0.6;
    ctx.strokeStyle = '#c9a52e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(235, 500);
    ctx.lineTo(235 + Math.cos(crankAngle) * 30, 500 + Math.sin(crankAngle) * 30);
    ctx.stroke();
    // The logbook on its stand.
    ctx.fillStyle = '#5a3a28';
    ctx.fillRect(920, 520, 110, 10);
    ctx.fillRect(965, 530, 12, 30);
    ctx.fillStyle = PALETTE.paper;
    ctx.fillRect(905, 488, 130, 34);
    ctx.strokeStyle = '#8a7a5a';
    ctx.strokeRect(905, 488, 130, 34);
    ctx.beginPath();
    ctx.moveTo(970, 488);
    ctx.lineTo(970, 522);
    ctx.stroke();
    // Door down.
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(0, 380, 70, 180);
    ctx.fillStyle = '#6b4a2f';
    ctx.fillRect(12, 396, 46, 148);
  }

  // The beam's path: lamp to each prism that is lined up, then out of the
  // great window when all three are. A sweeping beam once the crank turns.
  function drawBeam(state, t) {
    if (!state.flags.lampLit) return;
    const points = [[430, 300], [645, 365], [845, 315], [1035, 345], [1200, 300]];
    const solution = [1, 3, 2];
    let reach = 1;
    for (let i = 0; i < 3; i += 1) {
      if (state.prisms[i] === solution[i]) reach = i + 2;
      else break;
    }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255, 220, 130, 0.55)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < reach; i += 1) ctx.lineTo(points[i][0], points[i][1]);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 244, 200, 0.8)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < reach; i += 1) ctx.lineTo(points[i][0], points[i][1]);
    ctx.stroke();
    // Out of the window, sweeping the sea, once everything lines up.
    if (reach === 5) {
      const sweep = Math.sin(t * 0.7) * 0.35;
      const wx = 1200;
      const wy = 300;
      const ex = wx + Math.cos(sweep) * 260;
      const ey = wy + Math.sin(sweep) * 260;
      ctx.strokeStyle = 'rgba(255, 220, 130, 0.5)';
      ctx.lineWidth = 26;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHotspotMarks(state) {
    const scene = SCENES[state.scene];
    for (const spot of scene.hotspots) {
      if (!spotVisible(state, spot)) continue;
      const [x, y, w, h] = spotRect(state, spot);
      sparkle(ctx, x + w / 2, y - 6, state.time);
      if (state.hover && state.hover.hotspotId === spot.id) {
        ctx.strokeStyle = 'rgba(255, 233, 168, 0.9)';
        ctx.lineWidth = 3;
        rr(ctx, x - 4, y - 4, w + 8, h + 8, 10);
        ctx.stroke();
      }
    }
    for (const exit of scene.exits) {
      const [x, y, w, h] = exit.rect;
      sparkle(ctx, x + w / 2, y - 6, state.time);
    }
  }

  function drawTopBar(state) {
    ctx.fillStyle = 'rgba(10, 14, 22, 0.85)';
    ctx.fillRect(0, 0, VIEW.width, 40);
    ctx.fillStyle = '#e8e4da';
    ctx.font = `bold 17px ${SANS}`;
    ctx.textAlign = 'left';
    ctx.fillText(SCENE_NAMES[state.scene], 16, 26);
    const mins = state.minutes;
    const clock = `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
    ctx.fillStyle = '#b9c4d4';
    ctx.font = `15px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${clock}  ·  the Meridian reaches the rocks at midnight`, 640, 26);
    // Mute button.
    ctx.fillStyle = '#2c3646';
    rr(ctx, 1210, 8, 44, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#e8e4da';
    ctx.font = `bold 13px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('M', 1232, 26);
    ctx.textAlign = 'left';
  }

  function drawInventory(state) {
    ctx.fillStyle = '#141a24';
    ctx.fillRect(0, STRIP.top, VIEW.width, STRIP.height);
    ctx.fillStyle = '#3a4a5f';
    ctx.fillRect(0, STRIP.top, VIEW.width, 2);
    ctx.fillStyle = '#8a94a6';
    ctx.font = `bold 13px ${SANS}`;
    ctx.fillText('SATCHEL', 16, STRIP.top + 24);
    // Right of the slots: what the item in hand is, or how to use one.
    const hintX = 560;
    ctx.font = `italic 14px ${SERIF}`;
    ctx.fillStyle = '#8a94a6';
    if (state.selected) {
      ctx.fillText(`${ITEMS[state.selected].name} — ${ITEMS[state.selected].blurb}`, hintX, STRIP.top + 46);
    } else {
      ctx.fillText('Click an item to take it in hand, then click something in the scene.', hintX, STRIP.top + 46);
    }
    state.inventory.forEach((id, i) => {
      const sx = INVENTORY.x + i * (INVENTORY.slot + INVENTORY.gap);
      const sy = INVENTORY.y;
      const selected = state.selected === id;
      ctx.fillStyle = selected ? '#3a4a2a' : '#232c3a';
      rr(ctx, sx, sy, INVENTORY.slot, INVENTORY.slot, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.accent : '#3a4a5f';
      ctx.lineWidth = selected ? 3 : 1.5;
      rr(ctx, sx, sy, INVENTORY.slot, INVENTORY.slot, 8);
      ctx.stroke();
      drawItemIcon(ctx, id, sx + INVENTORY.slot / 2, sy + INVENTORY.slot / 2, state.time);
    });
    if (state.inventory.length === 0) {
      ctx.fillStyle = '#5a6a7e';
      ctx.font = `italic 14px ${SERIF}`;
      ctx.fillText('Empty — click things in the scene to pick them up.', INVENTORY.x, INVENTORY.y + 38);
    }
  }

  function drawItemIcon(ctx, id, cx, cy, t) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineWidth = 2;
    if (id === 'fish') {
      ctx.fillStyle = '#b9c4d4';
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-14, 0);
      ctx.lineTo(-24, -7);
      ctx.lineTo(-24, 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#20242c';
      ctx.beginPath();
      ctx.arc(8, -2, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (id === 'brass-key') {
      ctx.strokeStyle = '#e8b34b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-6, -4, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2, 2);
      ctx.lineTo(16, 14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(12, 10);
      ctx.lineTo(17, 7);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(15, 13);
      ctx.lineTo(20, 10);
      ctx.stroke();
    } else if (id === 'oil-can') {
      ctx.fillStyle = '#8a94a6';
      ctx.fillRect(-14, -8, 24, 20);
      ctx.fillStyle = '#6a7484';
      ctx.fillRect(-14, -8, 24, 5);
      ctx.strokeStyle = '#8a94a6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(10, -4);
      ctx.lineTo(20, -14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(-6, -16);
      ctx.lineTo(6, -16);
      ctx.lineTo(6, -8);
      ctx.stroke();
    } else if (id === 'matches-damp' || id === 'matches-dry') {
      ctx.fillStyle = id === 'matches-dry' ? '#c94f2e' : '#5a7a9e';
      ctx.fillRect(-14, -10, 28, 20);
      ctx.fillStyle = '#efe6c8';
      for (let i = -1; i <= 1; i += 1) {
        ctx.fillRect(i * 8 - 1, -6, 2, 12);
      }
      if (id === 'matches-damp') {
        ctx.fillStyle = 'rgba(120, 160, 200, 0.8)';
        ctx.beginPath();
        ctx.arc(8, 8, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (id === 'diary') {
      ctx.fillStyle = '#6e4a32';
      ctx.fillRect(-13, -14, 26, 28);
      ctx.fillStyle = PALETTE.paper;
      ctx.fillRect(-10, -11, 20, 22);
      ctx.strokeStyle = '#8a7a5a';
      ctx.beginPath();
      ctx.moveTo(-4, -8);
      ctx.lineTo(6, -8);
      ctx.moveTo(-4, -2);
      ctx.lineTo(6, -2);
      ctx.moveTo(-4, 4);
      ctx.lineTo(6, 4);
      ctx.stroke();
    } else if (id === 'spare-fuse') {
      ctx.fillStyle = '#c9c2ae';
      ctx.fillRect(-6, -14, 12, 28);
      ctx.fillStyle = '#8a6238';
      ctx.fillRect(-10, -16, 20, 5);
      ctx.fillRect(-10, 11, 20, 5);
    }
    ctx.restore();
  }

  function drawDialogue(state) {
    ctx.fillStyle = '#10151d';
    ctx.fillRect(0, BAR.top, VIEW.width, BAR.height);
    ctx.fillStyle = '#3a4a5f';
    ctx.fillRect(0, BAR.top, VIEW.width, 2);
    if (!state.dialogue) {
      ctx.fillStyle = '#8a94a6';
      ctx.font = `italic 17px ${SERIF}`;
      ctx.fillText(currentGoal(state), 40, BAR.top + 56);
      return;
    }
    const { speaker, text } = state.dialogue;
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `bold 17px ${SANS}`;
    ctx.fillText(speaker, 40, BAR.top + 30);
    ctx.fillStyle = '#e8e4da';
    ctx.font = `19px ${SERIF}`;
    const lines = wrapText(ctx, text, VIEW.width - 120);
    lines.slice(0, 2).forEach((line, i) => {
      ctx.fillText(line, 40, BAR.top + 58 + i * 26);
    });
    ctx.fillStyle = '#8a94a6';
    ctx.font = `13px ${SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', VIEW.width - 30, BAR.top + 82);
    ctx.textAlign = 'left';
  }

  function drawFusePanel(state) {
    ctx.fillStyle = 'rgba(8, 10, 16, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, SCENE.bottom);
    const p = FUSE_PANEL;
    ctx.fillStyle = '#232c3a';
    rr(ctx, p.x, p.y, p.w, p.h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 2;
    rr(ctx, p.x, p.y, p.w, p.h, 12);
    ctx.stroke();
    ctx.fillStyle = '#e8e4da';
    ctx.font = `bold 22px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText('The Fuse Box', p.x + p.w / 2, p.y + 44);
    ctx.font = `15px ${SERIF}`;
    ctx.fillStyle = '#b9c4d4';
    ctx.fillText('Marlow’s diary: red feeds the lamp, blue turns the lens,', p.x + p.w / 2, p.y + 76);
    ctx.fillText('green sounds the foghorn. Red first, then blue, green last.', p.x + p.w / 2, p.y + 98);
    ctx.textAlign = 'left';
    const colFill = { red: '#c94f2e', blue: '#3e6ec9', green: '#4a9e5a' };
    for (const sw of p.switches) {
      const on = state.fuse.thrown.includes(sw.colour);
      ctx.fillStyle = on ? colFill[sw.colour] : '#3a4250';
      rr(ctx, sw.x, sw.y, sw.w, sw.h, 8);
      ctx.fill();
      ctx.strokeStyle = on ? '#e8e4da' : '#5a6a7e';
      ctx.lineWidth = 2;
      rr(ctx, sw.x, sw.y, sw.w, sw.h, 8);
      ctx.stroke();
      ctx.fillStyle = '#e8e4da';
      ctx.font = `bold 15px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText(sw.colour.toUpperCase(), sw.x + sw.w / 2, sw.y + sw.h - 14);
      ctx.fillStyle = on ? '#e8e4da' : '#8a94a6';
      ctx.font = `bold 22px ${SANS}`;
      ctx.fillText(on ? 'I' : 'O', sw.x + sw.w / 2, sw.y + 40);
      ctx.textAlign = 'left';
    }
    if (state.fuse.blown) {
      ctx.fillStyle = '#c94f2e';
      ctx.font = `bold 17px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.fillText('The fuse has blown. Fit the spare from the stair drawer.', p.x + p.w / 2, p.y + p.h - 22);
      ctx.textAlign = 'left';
    }
    ctx.fillStyle = '#2c3646';
    rr(ctx, p.close.x, p.close.y, p.close.w, p.close.h, 6);
    ctx.fill();
    ctx.fillStyle = '#e8e4da';
    ctx.font = `bold 14px ${SANS}`;
    ctx.textAlign = 'center';
    ctx.fillText('Close', p.close.x + p.close.w / 2, p.close.y + 24);
    ctx.textAlign = 'left';
  }

  function drawDiaryPanel(state) {
    ctx.fillStyle = 'rgba(8, 10, 16, 0.6)';
    ctx.fillRect(0, 0, VIEW.width, SCENE.bottom);
    const p = DIARY_PANEL;
    ctx.fillStyle = PALETTE.paper;
    rr(ctx, p.x, p.y, p.w, p.h, 10);
    ctx.fill();
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 2;
    rr(ctx, p.x, p.y, p.w, p.h, 10);
    ctx.stroke();
    ctx.fillStyle = '#20242c';
    ctx.font = `19px ${SERIF}`;
    const lines = [];
    for (const page of DIARY_PAGES) {
      lines.push(...wrapText(ctx, page, p.w - 60));
      lines.push('');
    }
    lines.slice(0, 14).forEach((line, i) => {
      ctx.fillText(line, p.x + 30, p.y + 36 + i * 24);
    });
    ctx.fillStyle = '#8a7a5a';
    ctx.font = `13px ${SANS}`;
    ctx.fillText('click anywhere to close', p.x + 30, p.y + p.h - 16);
  }

  function drawWin(state) {
    ctx.fillStyle = 'rgba(8, 12, 20, 0.78)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `bold 56px ${SERIF}`;
    ctx.textAlign = 'center';
    ctx.fillText('The Light Is Lit', 640, 320);
    ctx.fillStyle = '#e8e4da';
    ctx.font = `22px ${SERIF}`;
    ctx.fillText('The beam sweeps out across the black water, and far below,', 640, 372);
    ctx.fillText('the Meridian turns away from the rocks. Gull Rock is safe tonight.', 640, 404);
    ctx.font = `18px ${SANS}`;
    ctx.fillStyle = '#b9c4d4';
    ctx.fillText(`Finished in ${state.actions} actions and ${state.clicks} clicks, at ${Math.floor(state.minutes / 60)}:${String(state.minutes % 60).padStart(2, '0')}.`, 640, 452);
    ctx.fillStyle = PALETTE.accent;
    ctx.font = `bold 20px ${SANS}`;
    ctx.fillText('Click anywhere to play again', 640, 510);
    ctx.textAlign = 'left';
  }

  function drawHover(state) {
    const hover = state.hover;
    if (!hover || !hover.label || hover.x === undefined) return;
    ctx.font = `14px ${SANS}`;
    const w = ctx.measureText(hover.label).width + 20;
    const x = Math.min(VIEW.width - w - 8, Math.max(8, hover.x + 16));
    const y = Math.min(SCENE.bottom - 34, Math.max(48, hover.y - 34));
    ctx.fillStyle = 'rgba(10, 14, 22, 0.9)';
    rr(ctx, x, y, w, 26, 6);
    ctx.fill();
    ctx.strokeStyle = '#3a4a5f';
    ctx.lineWidth = 1;
    rr(ctx, x, y, w, 26, 6);
    ctx.stroke();
    ctx.fillStyle = '#e8e4da';
    ctx.fillText(hover.label, x + 10, y + 18);
  }

  // The one thing Wren has to do next, in plain words.
  function currentGoal(state) {
    if (state.won) return 'The Meridian is safe. The light is lit.';
    if (!state.flags.gotFish) return 'Talk to Tobin on the jetty — the lamp is dark and the Meridian comes tonight.';
    if (!state.flags.keyTaken) return 'The gull is hoarding something shiny. She likes fish.';
    if (!state.flags.cupboardOpen) return 'The cottage cupboard is locked. The key should fit.';
    if (!state.flags.matchesDry) return 'The matches are damp — warm them on the cottage stove.';
    if (!state.flags.powerOn) return 'The lens motor is dead. The fuse box on the stair needs setting right.';
    if (!state.flags.lampLit) return 'Oil the great lamp and light it with your dry matches.';
    if (!beamLinedUp(state)) return 'Turn the prisms so the beam runs lamp to window.';
    return 'Everything is ready. Crank the lens and send the beam out.';
  }
}
