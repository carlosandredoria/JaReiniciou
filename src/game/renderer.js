import { GRID_COLS, GRID_ROWS, TILE_SIZE } from './map.js';
import { getCurrentStep, getNeededPickupStationForStep, ITEM_LABELS } from './tickets.js';
import { getCurrentBossPhase } from './boss.js';
import { computeCamera, screenToWorld, worldToScreen } from './camera.js';

export const CANVAS_WIDTH = GRID_COLS * TILE_SIZE;
export const CANVAS_HEIGHT = GRID_ROWS * TILE_SIZE;

function roundRect(ctx, x, y, w, h, r, fill, stroke, strokeColor = '#111827', fillColor = null, lineWidth = 2.2) {
  if (w <= 0 || h <= 0) return;
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
  if (fill) {
    if (fillColor) ctx.fillStyle = fillColor;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

/**
 * Shared expressive 2D cartoon character renderer used both in-game and
 * in the animated hero selection portraits.
 */
export function drawCartoonCharacter(ctx, x, y, char, opts = {}) {
  const app = char.appearance;
  const time = opts.time || 0;
  const reduced = Boolean(opts.reducedMotion);
  const scale = opts.scale || (opts.mini ? 0.72 : 1.0);
  const hScale = app.heightScale * scale;
  const wScale = app.widthScale * scale;

  const isMoving = Boolean(opts.isMoving);
  const isWorking = Boolean(opts.isWorking);
  const isSpeaking = Boolean(opts.isSpeaking);
  const mood = opts.happy ? 'happy' : opts.mood || 'normal';
  const facing = opts.facing || 'down';

  const walkPhase = opts.walkCycle || 0;
  const stepWave = isMoving && !reduced ? Math.sin(walkPhase) : 0;
  const bob = isMoving && !reduced ? Math.abs(Math.sin(walkPhase)) * 5 * scale : 0;
  const breathe = !reduced && !opts.seated ? Math.sin(time * 3.4 + (char.id.length * 1.1)) * 0.035 : 0;
  const lean = isMoving && !reduced ? (facing === 'right' ? 0.07 : facing === 'left' ? -0.07 : stepWave * 0.04) : 0;

  // Natural blinking every ~3.8 seconds
  const blinkCycle = (time + char.id.charCodeAt(0) * 0.37) % 3.9;
  const isBlinking = !reduced && mood !== 'shocked' && blinkCycle > 3.74;

  // Look offset for pupils
  let lookX = 0;
  let lookY = 0;
  if (facing === 'left') lookX = -2.2 * scale;
  else if (facing === 'right') lookX = 2.2 * scale;
  else if (facing === 'up') lookY = -1.6 * scale;
  else lookY = 0.7 * scale;

  ctx.save();
  ctx.translate(x, y - bob);

  // Soft ground shadow
  if (!opts.mini && !opts.portrait) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.beginPath();
    ctx.ellipse(0, 21 * scale + bob, 18 * wScale, 7.5 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player ring / Coffee turbo aura
  if (opts.isPlayer && !opts.portrait) {
    ctx.strokeStyle = opts.coffeeBoost ? '#ffca28' : '#ffffff';
    ctx.lineWidth = opts.coffeeBoost ? 3.5 : 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 21 * scale + bob, 21 * wScale, 9.5 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.rotate(lean);
  ctx.scale(1 - breathe * 0.6, 1 + breathe);

  // === BACK HAIR LAYER (Micaela's lush wavy dark-brown shoulder-length hair!) ===
  const headY = -23 * hScale;
  const headR = 14.5 * scale;
  const hairSway = reduced ? 0 : Math.sin(time * 4.2 + walkPhase * 0.5) * 1.6 * scale;

  if (app.hairStyle === 'wavy-shoulder') {
    ctx.fillStyle = app.hairColor;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.2 * scale;

    // Left & right wavy locks resting softly over shoulders
    ctx.beginPath();
    ctx.moveTo(-headR + 1, headY - 3 * scale);
    ctx.bezierCurveTo(
      -headR - 7 * scale, headY + 6 * scale,
      -headR - 3 * scale + hairSway, headY + 18 * scale,
      -headR - 6 * scale + hairSway, headY + 25 * scale
    );
    ctx.quadraticCurveTo(-headR + 3 * scale, headY + 27 * scale, -6 * scale, headY + 20 * scale);
    ctx.lineTo(6 * scale, headY + 20 * scale);
    ctx.quadraticCurveTo(headR - 3 * scale, headY + 27 * scale, headR + 6 * scale + hairSway, headY + 25 * scale);
    ctx.bezierCurveTo(
      headR + 3 * scale + hairSway, headY + 18 * scale,
      headR + 7 * scale, headY + 6 * scale,
      headR - 1, headY - 3 * scale
    );
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // === FLAPPING NINJA HEADBAND TAILS FOR ANTÓNIO ===
  if (app.hat === 'grinch-ninja') {
    const flap = reduced ? 0 : Math.sin(time * 9 + walkPhase) * 4 * scale;
    const tailDir = facing === 'right' ? -1 : 1;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 1.8 * scale;
    ctx.fillStyle = '#d32f2f';
    ctx.beginPath();
    ctx.moveTo(tailDir * 10 * scale, headY - 5 * scale);
    ctx.quadraticCurveTo(tailDir * 22 * scale, headY - 8 * scale + flap, tailDir * 28 * scale, headY - 1 * scale + flap);
    ctx.lineTo(tailDir * 25 * scale, headY + 4 * scale + flap);
    ctx.quadraticCurveTo(tailDir * 18 * scale, headY - 2 * scale + flap * 0.5, tailDir * 9 * scale, headY - 1 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // === LEGS & CARTOON SHOES ===
  if (!opts.seated) {
    const leftStride = stepWave * 4.5 * scale;
    const rightStride = -stepWave * 4.5 * scale;

    // Pants
    ctx.fillStyle = app.pantsColor;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2 * scale;
    roundRect(ctx, -10.5 * wScale, 8 * hScale + leftStride * 0.3, 8.5 * wScale, 11 * hScale, 4 * scale, true, true, '#111827', app.pantsColor, 2 * scale);
    roundRect(ctx, 2 * wScale, 8 * hScale + rightStride * 0.3, 8.5 * wScale, 11 * hScale, 4 * scale, true, true, '#111827', app.pantsColor, 2 * scale);

    // Shoes (Micaela wears bright sporty sneakers!)
    const shoeColor = app.accessory === 'sneakers' ? '#f8fafc' : '#1f2937';
    const shoeAccent = app.accessory === 'sneakers' ? '#00acc1' : '#374151';
    ctx.fillStyle = shoeColor;
    ctx.beginPath();
    ctx.ellipse(-6.5 * wScale, 19.5 * hScale + leftStride * 0.4, 6.2 * scale, 3.8 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(6.5 * wScale, 19.5 * hScale + rightStride * 0.4, 6.2 * scale, 3.8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (app.accessory === 'sneakers') {
      ctx.fillStyle = shoeAccent;
      ctx.fillRect(-9 * wScale, 18.5 * hScale + leftStride * 0.4, 5 * scale, 2 * scale);
      ctx.fillRect(4 * wScale, 18.5 * hScale + rightStride * 0.4, 5 * scale, 2 * scale);
    }
  }

  // === TORSO / FESTIVE SWEATER ===
  const torsoW = 30 * wScale;
  const torsoH = 26 * hScale;
  roundRect(ctx, -torsoW / 2, -13 * hScale, torsoW, torsoH, 10 * scale, true, true, '#111827', app.shirtColor, 2.3 * scale);

  // Raul's cute round Christmas sweater belly + snowflake trim
  if (app.belly) {
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 3 * hScale, 11.5 * wScale, 8 * hScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Festive knitted sweater band & snowflakes
  ctx.fillStyle = app.shirtAccent;
  ctx.fillRect(-torsoW / 2 + 2.5, -4 * hScale, torsoW - 5, 7 * hScale);

  // Subtle decorative dots/snowflakes on sweater hem
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  for (let dx = -9; dx <= 9; dx += 6) {
    ctx.beginPath();
    ctx.arc(dx * wScale, 9 * hScale, 1.3 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  if (!opts.mini) {
    ctx.fillStyle = '#111827';
    ctx.font = `900 ${Math.round(7.2 * scale)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(app.shirtBadge, 0, 1.8 * hScale);
  }

  // Character-specific sweater accessories
  if (app.accessory === 'toolbelt') {
    // Raul's leather toolbelt + visible screwdriver handle & wrench!
    ctx.fillStyle = '#5d4037';
    ctx.fillRect(-torsoW / 2 + 1, 6.5 * hScale, torsoW - 2, 4.5 * scale);
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(-3.5 * scale, 6 * hScale, 7 * scale, 5.5 * scale);
    // Tiny screwdriver handle sticking out on left hip
    ctx.fillStyle = '#ffca28';
    ctx.fillRect(-13 * wScale, 3.5 * hScale, 3.5 * scale, 7 * scale);
  } else if (app.accessory === 'soccer-scarf') {
    // António's festive striped football scarf
    roundRect(ctx, -torsoW / 2 + 2, -13.5 * hScale, torsoW - 4, 6 * scale, 3 * scale, true, true, '#111827', '#1565c0', 1.6 * scale);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6 * scale, -12.5 * hScale, 4 * scale, 4 * scale);
    ctx.fillRect(3 * scale, -12.5 * hScale, 4 * scale, 4 * scale);
    // Scarf tail hanging down
    roundRect(ctx, 4 * scale, -10 * hScale, 6 * scale, 13 * scale, 2.5 * scale, true, true, '#111827', '#1565c0', 1.5 * scale);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(5 * scale, -4 * scale, 4 * scale, 3 * scale);
  } else if (app.accessory === 'sneakers') {
    // Micaela's sporty zipper line
    ctx.strokeStyle = '#e0f7fa';
    ctx.lineWidth = 1.6 * scale;
    ctx.beginPath();
    ctx.moveTo(0, -12 * hScale);
    ctx.lineTo(0, -4 * hScale);
    ctx.stroke();
  } else if (app.accessory === 'charm-sparkle') {
    // Jorge's stylish V-neck collar
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath();
    ctx.moveTo(-6 * scale, -13 * hScale);
    ctx.lineTo(6 * scale, -13 * hScale);
    ctx.lineTo(0, -7 * hScale);
    ctx.closePath();
    ctx.fill();
  }

  // === EXPRESSIVE ANIMATED ARMS & HANDS ===
  const armSwing = isWorking && !reduced
    ? Math.sin(time * 24) * 7 * scale
    : isMoving && !reduced
      ? stepWave * 6 * scale
      : Math.sin(time * 3.2) * 1.2 * scale;
  const shockedRaise = mood === 'shocked' ? -11 * scale : 0;

  ctx.fillStyle = app.shirtColor;
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 2 * scale;
  // Left arm
  ctx.beginPath();
  ctx.ellipse(-torsoW / 2 - 2.5 * scale, -2 * hScale + armSwing * 0.5 + shockedRaise, 5.2 * scale, 8.5 * scale, mood === 'shocked' ? -0.55 : 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Right arm
  ctx.beginPath();
  ctx.ellipse(torsoW / 2 + 2.5 * scale, -2 * hScale - armSwing * 0.5 + shockedRaise, 5.2 * scale, 8.5 * scale, mood === 'shocked' ? 0.55 : -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cartoon hands
  ctx.fillStyle = app.skin;
  ctx.beginPath();
  ctx.arc(-torsoW / 2 - 4 * scale, 4 * hScale + armSwing * 0.6 + shockedRaise * 1.4, 4.2 * scale, 0, Math.PI * 2);
  ctx.arc(torsoW / 2 + 4 * scale, 4 * hScale - armSwing * 0.6 + shockedRaise * 1.4, 4.2 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // === HEAD ===
  ctx.fillStyle = app.skin;
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 2.4 * scale;
  ctx.stroke();

  // Cute ears
  ctx.fillStyle = app.skin;
  ctx.beginPath();
  ctx.arc(-headR + 1, headY + 1 * scale, 3.2 * scale, 0, Math.PI * 2);
  ctx.arc(headR - 1, headY + 1 * scale, 3.2 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm rosy cartoon cheeks
  ctx.fillStyle = 'rgba(244, 114, 182, 0.32)';
  ctx.beginPath();
  ctx.ellipse(-7.5 * scale, headY + 4.5 * scale, 3.4 * scale, 2 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(7.5 * scale, headY + 4.5 * scale, 3.4 * scale, 2 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  // === HAIR & SIGNATURE HEADGEAR ===
  if (app.hairStyle === 'bald') {
    // Raul (40s): Glossy bald highlight + animated floppy Santa hat!
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.beginPath();
    ctx.ellipse(-5 * scale, headY - 7 * scale, 4.5 * scale, 2.2 * scale, -0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-1.5 * scale, headY - 10 * scale, 1.5 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Tilted festive Santa hat with bouncing pom-pom
    const pomBounce = reduced ? 0 : Math.sin(time * 7 + walkPhase) * 2.5 * scale;
    ctx.fillStyle = '#d32f2f';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(-4 * scale, headY - 11 * scale);
    ctx.lineTo(14 * scale, headY - 7 * scale);
    ctx.quadraticCurveTo(17 * scale, headY - 22 * scale + pomBounce, 11 * scale, headY - 26 * scale + pomBounce);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Fluffy white brim
    roundRect(ctx, -5 * scale, headY - 13 * scale, 20 * scale, 5.2 * scale, 3 * scale, true, true, '#111827', '#ffffff', 1.8 * scale);
    // Pom-pom
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(11 * scale, headY - 26 * scale + pomBounce, 4.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (app.hat === 'grinch-ninja') {
    // António (late 20s/early 30s): Grinch-green ninja hood + short dark-brown hair tufts + red ninja band!
    ctx.fillStyle = '#2e7d32';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.arc(0, headY - 2 * scale, headR + 2 * scale, Math.PI * 0.92, Math.PI * 2.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dark-brown short spiky hair peeking out front
    ctx.fillStyle = app.hairColor;
    ctx.beginPath();
    ctx.moveTo(-9 * scale, headY - 8 * scale);
    ctx.lineTo(-4 * scale, headY - 14 * scale);
    ctx.lineTo(0, headY - 9 * scale);
    ctx.lineTo(5 * scale, headY - 14.5 * scale);
    ctx.lineTo(9 * scale, headY - 8 * scale);
    ctx.closePath();
    ctx.fill();

    // Red ninja headband with metal plate
    roundRect(ctx, -headR - 1, headY - 9 * scale, (headR + 1) * 2, 4.5 * scale, 2 * scale, true, true, '#111827', '#d32f2f', 1.6 * scale);
    roundRect(ctx, -5 * scale, headY - 9.5 * scale, 10 * scale, 5.2 * scale, 2 * scale, true, true, '#111827', '#cfd8dc', 1.4 * scale);
  } else if (app.hairStyle === 'wavy-shoulder') {
    // Micaela (late 20s/early 30s): Wavy dark-brown parted crown, glossy highlight + call-center headset!
    ctx.fillStyle = app.hairColor;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(0, headY - 3 * scale, headR + 1.5 * scale, Math.PI * 0.98, Math.PI * 2.02);
    ctx.quadraticCurveTo(8 * scale, headY - 6 * scale, 2 * scale, headY - 10 * scale);
    ctx.quadraticCurveTo(-5 * scale, headY - 6 * scale, -headR - 1.5 * scale, headY - 3 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Warm glossy hair sheen
    ctx.strokeStyle = 'rgba(255, 224, 178, 0.45)';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.arc(0, headY - 4 * scale, headR - 3 * scale, Math.PI * 1.2, Math.PI * 1.55);
    ctx.stroke();

    // Detailed Call-Center Headset + Boom Mic + Festive Holly Bow!
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 3 * scale;
    ctx.beginPath();
    ctx.arc(0, headY - 1 * scale, headR + 3 * scale, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    // Ear cups
    roundRect(ctx, -headR - 4.5 * scale, headY - 4 * scale, 4.5 * scale, 9 * scale, 2 * scale, true, true, '#111827', '#37474f', 1.5 * scale);
    roundRect(ctx, headR, headY - 4 * scale, 4.5 * scale, 9 * scale, 2 * scale, true, true, '#111827', '#37474f', 1.5 * scale);
    // Boom mic curving near cheek
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 1.8 * scale;
    ctx.beginPath();
    ctx.moveTo(headR + 1, headY + 3 * scale);
    ctx.quadraticCurveTo(headR - 2 * scale, headY + 9 * scale, 4.5 * scale, headY + 8 * scale);
    ctx.stroke();
    // Cute festive red bow on top left of headset
    ctx.fillStyle = '#e53935';
    ctx.beginPath();
    ctx.arc(-9.5 * scale, headY - 13 * scale, 3.8 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Jorge (40s): Short brown styled hair + friendly 40s stubble + sunglasses with animated glint!
    ctx.fillStyle = app.hairColor;
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.arc(0, headY - 3.5 * scale, headR + 0.8 * scale, Math.PI * 0.96, Math.PI * 2.04);
    ctx.quadraticCurveTo(5 * scale, headY - 9 * scale, -4 * scale, headY - 7 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle warm 40s stubble shadow along chin/jaw
    ctx.fillStyle = 'rgba(92, 61, 40, 0.22)';
    ctx.beginPath();
    ctx.arc(0, headY + 4.5 * scale, 10.5 * scale, 0.14 * Math.PI, 0.86 * Math.PI);
    ctx.fill();

    // Stylish Algarve Sunglasses perched on forehead!
    roundRect(ctx, -11.5 * scale, headY - 12.5 * scale, 10 * scale, 5.5 * scale, 2 * scale, true, true, '#111827', '#0f172a', 1.6 * scale);
    roundRect(ctx, 1.5 * scale, headY - 12.5 * scale, 10 * scale, 5.5 * scale, 2 * scale, true, true, '#111827', '#0f172a', 1.6 * scale);
    ctx.fillStyle = '#ffd54f';
    ctx.fillRect(-1.8 * scale, headY - 10.8 * scale, 3.6 * scale, 2 * scale);
    // Animated lens glint
    const glintX = reduced ? 0 : ((time * 18) % 8) - 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.moveTo(-8 * scale + glintX * 0.4, headY - 11.5 * scale);
    ctx.lineTo(-5 * scale + glintX * 0.4, headY - 8 * scale);
    ctx.stroke();
  }

  // === BIG EXPRESSIVE CARTOON EYES ===
  const eyeY = headY + 0.5 * scale;
  const eyeOffsetX = 5 * scale;
  const eyeR = (mood === 'shocked' ? 4.3 : 3.4) * scale;

  if (mood === 'happy' && !opts.portrait) {
    // Joyful curved cartoon eyes ^ ^
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.4 * scale;
    ctx.beginPath();
    ctx.arc(-eyeOffsetX, eyeY + 1 * scale, 3.5 * scale, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(eyeOffsetX, eyeY + 1 * scale, 3.5 * scale, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (isBlinking) {
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.moveTo(-eyeOffsetX - 3 * scale, eyeY);
    ctx.lineTo(-eyeOffsetX + 3 * scale, eyeY);
    ctx.moveTo(eyeOffsetX - 3 * scale, eyeY);
    ctx.lineTo(eyeOffsetX + 3 * scale, eyeY);
    ctx.stroke();
  } else {
    // White cartoon sclera
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 1.6 * scale;
    ctx.beginPath();
    ctx.arc(-eyeOffsetX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX, eyeY, eyeR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Expressive pupils
    const pupilR = (mood === 'shocked' ? 1.3 : 2.0) * scale;
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(-eyeOffsetX + lookX * 0.65, eyeY + lookY * 0.65, pupilR, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + lookX * 0.65, eyeY + lookY * 0.65, pupilR, 0, Math.PI * 2);
    ctx.fill();

    // Catchlight sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-eyeOffsetX + lookX * 0.4 - 1 * scale, eyeY - 1 * scale, 0.9 * scale, 0, Math.PI * 2);
    ctx.arc(eyeOffsetX + lookX * 0.4 - 1 * scale, eyeY - 1 * scale, 0.9 * scale, 0, Math.PI * 2);
    ctx.fill();
  }

  // === EXPRESSIVE EYEBROWS ===
  ctx.strokeStyle = char.id === 'antonio' ? '#1b5e20' : '#3e2723';
  ctx.lineWidth = 2.2 * scale;
  ctx.beginPath();
  if (mood === 'swear' || (char.id === 'antonio' && mood !== 'happy' && mood !== 'shocked')) {
    // Grinch / angry angled brows
    ctx.moveTo(-eyeOffsetX - 3.5 * scale, eyeY - 5.5 * scale);
    ctx.lineTo(-eyeOffsetX + 3 * scale, eyeY - 3.2 * scale);
    ctx.moveTo(eyeOffsetX + 3.5 * scale, eyeY - 5.5 * scale);
    ctx.lineTo(eyeOffsetX - 3 * scale, eyeY - 3.2 * scale);
  } else if (mood === 'shocked') {
    // High surprised brows
    ctx.arc(-eyeOffsetX, eyeY - 4.5 * scale, 3.5 * scale, Math.PI * 1.15, Math.PI * 1.85);
    ctx.moveTo(eyeOffsetX - 3 * scale, eyeY - 6 * scale);
    ctx.arc(eyeOffsetX, eyeY - 4.5 * scale, 3.5 * scale, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    ctx.moveTo(-eyeOffsetX - 3 * scale, eyeY - 5 * scale);
    ctx.lineTo(-eyeOffsetX + 3 * scale, eyeY - 5.3 * scale);
    ctx.moveTo(eyeOffsetX - 3 * scale, eyeY - 5.3 * scale);
    ctx.lineTo(eyeOffsetX + 3 * scale, eyeY - 5 * scale);
  }
  ctx.stroke();

  // === ANIMATED MOUTH ===
  const mouthY = headY + 7.2 * scale;
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.9 * scale;
  if (mood === 'shocked') {
    // Big cartoon O-mouth of pure terror (D. Graça / Apple!)
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.ellipse(0, mouthY, 3.4 * scale, 4.2 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'swear') {
    // Comic shouting/grumbling mouth
    ctx.fillStyle = '#7f1d1d';
    roundRect(ctx, -4.5 * scale, mouthY - 2 * scale, 9 * scale, 4.5 * scale, 2 * scale, true, true, '#111827', '#7f1d1d', 1.6 * scale);
  } else if (isSpeaking && !reduced && Math.sin(time * 18) > 0) {
    // Talking cartoon mouth
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.ellipse(0, mouthY, 4 * scale, 2.7 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (char.id === 'jorge' || mood === 'happy') {
    // Bright charismatic toothy cartoon grin!
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, mouthY - 1.5 * scale, 5.2 * scale, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (char.id === 'antonio' && !isWorking) {
    // Playful Grinch half-smirk
    ctx.beginPath();
    ctx.moveTo(-4 * scale, mouthY + 0.5 * scale);
    ctx.quadraticCurveTo(1 * scale, mouthY + 1.5 * scale, 4.5 * scale, mouthY - 1.2 * scale);
    ctx.stroke();
  } else {
    // Warm cheerful smile
    ctx.beginPath();
    ctx.arc(0, mouthY - 1.5 * scale, 4.4 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  // === CARTOON EMOTE PROPS (Sweat drop / Working sparks / Charm star) ===
  if (mood === 'shocked') {
    const dropY = headY - 8 * scale + (reduced ? 0 : Math.sin(time * 12) * 2 * scale);
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.4 * scale;
    ctx.beginPath();
    ctx.moveTo(headR + 3 * scale, dropY - 5 * scale);
    ctx.quadraticCurveTo(headR + 7 * scale, dropY + 1 * scale, headR + 3 * scale, dropY + 4 * scale);
    ctx.quadraticCurveTo(headR - 1 * scale, dropY + 1 * scale, headR + 3 * scale, dropY - 5 * scale);
    ctx.fill();
    ctx.stroke();
  } else if (isWorking && !reduced) {
    // Animated comic action sparks while tinkering!
    const spark = Math.sin(time * 20) * 3 * scale;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(torsoW / 2 + 7 * scale, -6 * hScale + spark);
    ctx.lineTo(torsoW / 2 + 12 * scale, -10 * hScale + spark);
    ctx.moveTo(torsoW / 2 + 8 * scale, 1 * hScale - spark);
    ctx.lineTo(torsoW / 2 + 13 * scale, 2 * hScale - spark);
    ctx.stroke();
  }

  // === HELD ITEM BADGE ===
  if (opts.heldItem && ITEM_LABELS[opts.heldItem]) {
    const item = ITEM_LABELS[opts.heldItem];
    const itemBob = reduced ? 0 : Math.sin(time * 6) * 1.5 * scale;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(19 * scale, -5 * scale + itemBob, 13.5 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.2 * scale;
    ctx.stroke();
    ctx.font = `${Math.round(15 * scale)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(item.icon, 19 * scale, 0.5 * scale + itemBob);
  }

  // === NAME TAG ===
  if (!opts.mini && !opts.portrait) {
    ctx.font = '800 11px system-ui, sans-serif';
    const nw = ctx.measureText(char.name).width + 12;
    roundRect(ctx, -nw / 2, 23 * scale, nw, 16, 7, true, false, null, 'rgba(15, 23, 42, 0.88)');
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(char.name, 0, 23 * scale + 12);
  }

  ctx.restore();
}

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.time = 0;
    this.reducedMotion = false;
    this.viewWidth = CANVAS_WIDTH;
    this.viewHeight = CANVAS_HEIGHT;
    this.dpr = 1;
    this.camera = computeCamera({
      viewWidth: CANVAS_WIDTH,
      viewHeight: CANVAS_HEIGHT,
      targetWorldX: CANVAS_WIDTH / 2,
      targetWorldY: CANVAS_HEIGHT / 2,
      unlockedZones: ['helpdesk']
    });
    this.snowflakes = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 97) % CANVAS_WIDTH,
      y: (i * 53) % CANVAS_HEIGHT,
      r: 1.8 + (i % 3) * 0.9,
      speed: 18 + (i % 5) * 9,
      drift: (i % 2 === 0 ? 1 : -1) * (6 + (i % 4) * 3)
    }));
  }

  setReducedMotion(flag) {
    this.reducedMotion = Boolean(flag);
  }

  resizeForHiDPI() {
    const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : null;
    const cssW = rect && rect.width > 40 ? Math.round(rect.width) : CANVAS_WIDTH;
    const cssH = rect && rect.height > 40 ? Math.round(rect.height) : CANVAS_HEIGHT;
    const dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 2);

    this.viewWidth = cssW;
    this.viewHeight = cssH;
    this.dpr = dpr;
    this.canvas.width = Math.round(cssW * dpr);
    this.canvas.height = Math.round(cssH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  screenToTile(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return screenToWorld(this.camera, sx, sy);
  }

  render(engine, dt = 0.016) {
    if (!this.reducedMotion) {
      this.time += dt;
    }

    // Keep backing resolution matched to responsive container size
    const rect = this.canvas.getBoundingClientRect ? this.canvas.getBoundingClientRect() : null;
    if (rect && rect.width > 40 && rect.height > 40) {
      const rw = Math.round(rect.width);
      const rh = Math.round(rect.height);
      if (Math.abs(rw - this.viewWidth) > 2 || Math.abs(rh - this.viewHeight) > 2) {
        this.resizeForHiDPI();
      }
    }

    // Update smooth follow camera
    const focusX = engine.groupEvent && engine.groupEvent.id === 'dona_graca'
      ? 2.8 * TILE_SIZE
      : engine.player.x * TILE_SIZE;
    const focusY = engine.groupEvent && engine.groupEvent.id === 'dona_graca'
      ? 6.6 * TILE_SIZE
      : engine.player.y * TILE_SIZE;

    this.camera = computeCamera({
      viewWidth: this.viewWidth,
      viewHeight: this.viewHeight,
      targetWorldX: focusX,
      targetWorldY: focusY,
      unlockedZones: engine.level.unlockedZones,
      prevCam: this.camera,
      lerp: this.reducedMotion ? 1.0 : Math.min(1, dt * 8.5)
    });

    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, this.viewWidth, this.viewHeight);

    // === WORLD SPACE (Camera Transform Applied) ===
    ctx.save();
    ctx.scale(this.camera.zoom, this.camera.zoom);
    ctx.translate(-this.camera.x, -this.camera.y);

    if (engine.map.isBoss) {
      this._drawBossRoom(ctx, engine);
    } else {
      this._drawHotelMap(ctx, engine);
    }

    const { urgentStations, pickupHints } = this._getObjectiveSets(engine);
    this._drawStations(ctx, engine, urgentStations, pickupHints);

    if (!engine.map.isBoss) {
      this._drawCallCenterColleagues(ctx, engine);
      this._drawItTeamNpcs(ctx, engine);
    } else {
      this._drawBossCeoAndRadioCrew(ctx, engine);
    }

    if (engine.groupEvent && engine.groupEvent.id === 'dona_graca') {
      this._drawDonaGracaSpotlight(ctx);
    }

    // Tap-to-move floor ripple feedback
    if (engine.tapRipples && engine.tapRipples.length > 0) {
      this._drawTapRipples(ctx, engine.tapRipples);
    }

    if (engine.player.path && engine.player.path.length > 0) {
      this._drawMovePath(ctx, engine.player.path);
    }

    const isMoving = Boolean(
      (engine.player.path && engine.player.path.length > 0) ||
        engine.player.walkCycle !== this._lastWalkCycle
    );
    this._lastWalkCycle = engine.player.walkCycle;

    drawCartoonCharacter(ctx, engine.player.x * TILE_SIZE, engine.player.y * TILE_SIZE, engine.character, {
      time: this.time,
      reducedMotion: this.reducedMotion,
      facing: engine.player.facing,
      walkCycle: engine.player.walkCycle,
      isMoving,
      heldItem: engine.player.heldItem,
      isPlayer: true,
      isWorking: Boolean(engine.player.activeWork),
      isSpeaking: engine.hasBubbleFor('player'),
      coffeeBoost: engine.player.coffeeBoostTimer > 0,
      mood: engine.player.mood,
      happy: engine.state === 'victory'
    });

    if (engine.player.activeWork) {
      this._drawWorkProgress(ctx, engine);
    }

    for (const p of engine.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.ttl * 1.4));
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x * TILE_SIZE, p.y * TILE_SIZE, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();

    // === SCREEN SPACE OVERLAYS (Snow, Off-screen Objective Arrows, Crisp Unclipped Bubbles) ===
    this._drawSnow(ctx, dt);
    this._drawOffscreenPointers(ctx, engine, urgentStations, pickupHints);

    for (const b of engine.bubbles) {
      this._drawBubbleScreenSpace(ctx, b);
    }
  }

  _getObjectiveSets(engine) {
    const urgentStations = new Set();
    const pickupHints = new Set();

    if (engine.level.isBoss && engine.boss) {
      const phase = getCurrentBossPhase(engine.boss);
      if (phase) urgentStations.add(phase.targetStation);
      if (engine.boss.composure < 45) pickupHints.add('boss_coffee');
    } else {
      for (const t of engine.tickets) {
        const step = getCurrentStep(t);
        if (!step) continue;
        if (step.requiredItem && engine.player.heldItem !== step.requiredItem) {
          const pickupId = getNeededPickupStationForStep(step);
          if (pickupId) pickupHints.add(pickupId);
        } else {
          urgentStations.add(step.station);
        }
      }
    }
    return { urgentStations, pickupHints };
  }

  _drawTapRipples(ctx, ripples) {
    ctx.save();
    for (const r of ripples) {
      const prog = 1 - r.ttl / r.maxTtl;
      const radius = 8 + prog * 24;
      ctx.globalAlpha = Math.max(0, 1 - prog);
      ctx.strokeStyle = r.isStation ? '#fbbf24' : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x * TILE_SIZE, r.y * TILE_SIZE, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawOffscreenPointers(ctx, engine, urgentStations, pickupHints) {
    const targets = [];
    for (const st of engine.map.stations) {
      if (st.locked) continue;
      if (urgentStations.has(st.id)) {
        targets.push({ st, color: '#fbbf24', urgent: true });
      } else if (pickupHints.has(st.id)) {
        targets.push({ st, color: '#38bdf8', urgent: false });
      }
    }
    if (targets.length === 0) return;

    const pad = 26;
    const vw = this.viewWidth;
    const vh = this.viewHeight;
    const cx = vw / 2;
    const cy = vh / 2;

    for (const { st, color } of targets) {
      const { sx, sy } = worldToScreen(this.camera, (st.x + 0.5) * TILE_SIZE, (st.y + 0.5) * TILE_SIZE);
      if (sx >= 16 && sx <= vw - 16 && sy >= 16 && sy <= vh - 16) continue;

      const angle = Math.atan2(sy - cy, sx - cx);
      const ex = Math.max(pad, Math.min(vw - pad, sx));
      const ey = Math.max(pad, Math.min(vh - pad, sy));

      ctx.save();
      ctx.translate(ex, ey);
      // Directional pointer triangle
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = color;
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(8, -8);
      ctx.lineTo(8, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Badge with station icon
      ctx.fillStyle = color;
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.icon, 0, 1);
      ctx.restore();
    }
  }

  _drawDonaGracaSpotlight(ctx) {
    const px = 2.5 * TILE_SIZE;
    const py = 6.5 * TILE_SIZE;
    ctx.save();
    // Soft dramatic dim overlay around everything except the phone
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Expanding comic phone ring waves
    for (let i = 0; i < 3; i++) {
      const r = 24 + (((this.time * 48 + i * 24) % 72));
      const alpha = Math.max(0, 1 - r / 96);
      ctx.strokeStyle = `rgba(255, 82, 82, ${alpha})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawHotelMap(ctx, engine) {
    const zones = engine.level.unlockedZones;

    // 1. Hotel Corridor & Departments (top rows 1..2)
    for (let y = 1; y <= 2; y++) {
      for (let x = 1; x < GRID_COLS - 1; x++) {
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;
        ctx.fillStyle = (x + y) % 2 === 0 ? '#6d1b2d' : '#7b2236';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = 'rgba(255, 213, 79, 0.16)';
        ctx.strokeRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      }
    }

    // 2. Helpdesk Office (x 1..9, y 4..8)
    for (let y = 4; y <= 8; y++) {
      for (let x = 1; x <= 9; x++) {
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;
        ctx.fillStyle = (x + y) % 2 === 0 ? '#ede4d8' : '#e2d7c6';
        ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
      }
    }
    // Cozy festive rug under Call Center
    ctx.fillStyle = '#b71c1c';
    ctx.fillRect(1 * TILE_SIZE + 6, 7 * TILE_SIZE + 8, 4 * TILE_SIZE - 12, 2 * TILE_SIZE - 14);
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 3;
    ctx.strokeRect(1 * TILE_SIZE + 12, 7 * TILE_SIZE + 14, 4 * TILE_SIZE - 24, 2 * TILE_SIZE - 26);

    // 3. CSI & CORE Wings (x 11..14, y 4..8)
    for (let y = 4; y <= 6; y++) {
      for (let x = 11; x <= 14; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#cfd8dc' : '#b0bec5';
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
    for (let y = 7; y <= 8; y++) {
      for (let x = 11; x <= 14; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#d1c4e9' : '#c5cae9';
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }

    // Walls
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (engine.map.grid[y][x] === '#') {
          this._drawWallTile(ctx, x, y, y === 0);
        }
      }
    }

    // Zone banners
    this._drawZoneLabel(ctx, 5.5 * TILE_SIZE, 3.5 * TILE_SIZE, '🎄 IT HELPDESK PORTOBAY 🎄', '#1b5e20');
    this._drawZoneLabel(ctx, 13 * TILE_SIZE, 3.5 * TILE_SIZE, zones.includes('it_wings') ? '🛡️ CSI & CORE 🏨' : '🔒 CSI & CORE (Turno 3)', '#263238');
    if (!zones.includes('hotel')) {
      this._drawLockedOverlay(ctx, TILE_SIZE, TILE_SIZE, 14 * TILE_SIZE, 2 * TILE_SIZE, '🔒 DEPARTAMENTOS DO HOTEL (Abre no Turno 4!)');
    }
    if (!zones.includes('it_wings')) {
      this._drawLockedOverlay(ctx, 11 * TILE_SIZE, 4 * TILE_SIZE, 4 * TILE_SIZE, 5 * TILE_SIZE, '🔒 CSI & CORE\n(Turno 3)');
    }

    // Christmas Trees
    this._drawChristmasTree(ctx, 9.45 * TILE_SIZE, 4.45 * TILE_SIZE, 0.85);
    this._drawChristmasTree(ctx, 1.45 * TILE_SIZE, 4.4 * TILE_SIZE, 0.72);
    if (zones.includes('hotel')) {
      this._drawChristmasTree(ctx, 4.5 * TILE_SIZE, 1.4 * TILE_SIZE, 0.65);
      this._drawChristmasTree(ctx, 11.5 * TILE_SIZE, 1.4 * TILE_SIZE, 0.65);
    }

    // CSI Laser Barrier visual (gentle pulse <= 1.5Hz)
    if (zones.includes('it_wings')) {
      const pulse = 0.55 + 0.35 * Math.sin(this.time * 3.5);
      ctx.save();
      ctx.strokeStyle = `rgba(229, 57, 53, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(11.15 * TILE_SIZE, 4.3 * TILE_SIZE);
      ctx.lineTo(11.15 * TILE_SIZE, 5.8 * TILE_SIZE);
      ctx.stroke();
      ctx.restore();
    }

    this._drawFairyLights(ctx, TILE_SIZE, 22, CANVAS_WIDTH - TILE_SIZE);
  }

  _drawBossRoom(ctx, engine) {
    for (let y = 1; y < GRID_ROWS - 1; y++) {
      for (let x = 1; x < GRID_COLS - 1; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#6d4c41' : '#5d4037';
        ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
    ctx.fillStyle = '#880e4f';
    ctx.fillRect(3.2 * TILE_SIZE, 3.6 * TILE_SIZE, 9.6 * TILE_SIZE, 4.5 * TILE_SIZE);
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 4;
    ctx.strokeRect(3.4 * TILE_SIZE, 3.8 * TILE_SIZE, 9.2 * TILE_SIZE, 4.1 * TILE_SIZE);

    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        if (x === 0 || y === 0 || x === GRID_COLS - 1 || y === GRID_ROWS - 1) {
          this._drawWallTile(ctx, x, y, y === 0);
        }
      }
    }

    // Giant Microsoft Teams Conference TV
    const tvX = 6 * TILE_SIZE;
    const tvY = 10;
    const tvW = 4 * TILE_SIZE;
    const tvH = 48;
    ctx.fillStyle = '#111827';
    ctx.fillRect(tvX, tvY, tvW, tvH);
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 3;
    ctx.strokeRect(tvX, tvY, tvW, tvH);

    const boss = engine.boss;
    const phase = getCurrentBossPhase(boss);
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    if (boss && boss.status === 'won') {
      ctx.fillStyle = '#4caf50';
      ctx.fillRect(tvX + 4, tvY + 4, tvW - 8, tvH - 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillText('🎄 TEAMS HD ONLINE — FELIZ NATAL! 🎄', tvX + tvW / 2, tvY + 29);
    } else if (phase) {
      ctx.fillStyle = '#3f51b5';
      ctx.fillRect(tvX + 4, tvY + 4, tvW - 8, tvH - 8);
      ctx.fillStyle = '#ffeb3b';
      const labels = {
        audio: '🔇 TEAMS: SEM SOM (HDMI?!)',
        camera: '🦌 TEAMS: FILTRO RENA PRESO!',
        update: '⏳ TEAMS: A ATUALIZAR 99%...',
        reboot: '💥 ERRO MICROSOFT 0xNATAL'
      };
      ctx.fillText(labels[phase.id] || 'TEAMS BUG', tvX + tvW / 2, tvY + 29);
    }

    // Executive CEO Desk
    roundRect(ctx, 7 * TILE_SIZE + 4, 2.35 * TILE_SIZE, 3 * TILE_SIZE - 8, 1.45 * TILE_SIZE, 10, true, true, '#d7ccc8', '#3e2723');
    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GABINETE DO CEO • PORTOBAY', 8.5 * TILE_SIZE, 3.62 * TILE_SIZE);

    this._drawChristmasTree(ctx, 13.9 * TILE_SIZE, 2.1 * TILE_SIZE, 1.35);
    this._drawChristmasTree(ctx, 2.1 * TILE_SIZE, 2.1 * TILE_SIZE, 1.05);
    this._drawFairyLights(ctx, TILE_SIZE, 18, 5.8 * TILE_SIZE);
    this._drawFairyLights(ctx, 10.2 * TILE_SIZE, 18, CANVAS_WIDTH - TILE_SIZE);
  }

  _drawWallTile(ctx, x, y, hasWindow = false) {
    const px = x * TILE_SIZE;
    const py = y * TILE_SIZE;
    ctx.fillStyle = '#37474f';
    ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    ctx.fillStyle = '#455a64';
    ctx.fillRect(px + 2, py + 2, TILE_SIZE - 4, TILE_SIZE - 10);

    if (hasWindow && x > 0 && x < GRID_COLS - 1 && x % 3 === 1) {
      ctx.fillStyle = '#1a237e';
      ctx.fillRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 22);
      ctx.fillStyle = '#e3f2fd';
      ctx.fillRect(px + 8, py + TILE_SIZE - 22, TILE_SIZE - 16, 8);
      ctx.strokeStyle = '#cfd8dc';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 8, py + 8, TILE_SIZE - 16, TILE_SIZE - 22);
    }
  }

  _drawFairyLights(ctx, startX, y, endX) {
    const colors = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff'];
    ctx.save();
    ctx.strokeStyle = '#1b5e20';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();

    const step = 36;
    let idx = 0;
    for (let x = startX + 12; x < endX - 10; x += step) {
      const glow = 0.65 + 0.35 * Math.sin(this.time * 2.2 + idx * 1.1);
      ctx.fillStyle = colors[idx % colors.length];
      ctx.globalAlpha = glow;
      ctx.beginPath();
      ctx.arc(x, y + 6, 4.5, 0, Math.PI * 2);
      ctx.fill();
      idx++;
    }
    ctx.restore();
  }

  _drawChristmasTree(ctx, cx, cy, scale = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 26, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5d4037';
    ctx.fillRect(-6, 14, 12, 14);

    const layers = [
      { y: 16, w: 28, h: 24, c: '#1b5e20' },
      { y: 2, w: 23, h: 22, c: '#2e7d32' },
      { y: -12, w: 17, h: 20, c: '#388e3c' }
    ];
    for (const l of layers) {
      ctx.fillStyle = l.c;
      ctx.beginPath();
      ctx.moveTo(0, l.y - l.h);
      ctx.lineTo(-l.w, l.y);
      ctx.lineTo(l.w, l.y);
      ctx.closePath();
      ctx.fill();
    }

    const ornaments = [
      [-10, 8, '#ff5252'],
      [11, 6, '#ffd740'],
      [0, -2, '#40c4ff'],
      [-8, -10, '#ffd740'],
      [7, -13, '#ff5252']
    ];
    for (const [ox, oy, c] of ornaments) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(ox, oy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#ffd740';
    ctx.beginPath();
    ctx.arc(0, -33, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawZoneLabel(ctx, cx, cy, text, bg) {
    ctx.save();
    ctx.font = 'bold 12px system-ui, sans-serif';
    const w = ctx.measureText(text).width + 20;
    roundRect(ctx, cx - w / 2, cy - 12, w, 24, 12, true, true, '#ffd54f', bg);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(text, cx, cy + 4);
    ctx.restore();
  }

  _drawLockedOverlay(ctx, x, y, w, h, label) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 24, 34, 0.62)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    const lines = label.split('\n');
    lines.forEach((line, i) => {
      ctx.fillText(line, x + w / 2, y + h / 2 + (i - (lines.length - 1) / 2) * 20);
    });
    ctx.restore();
  }

  _drawStations(ctx, engine, urgentStations, pickupHints) {
    for (const st of engine.map.stations) {
      if (st.locked) continue;
      const px = st.x * TILE_SIZE;
      const py = st.y * TILE_SIZE;
      const isUrgent = urgentStations.has(st.id);
      const isPickupHint = pickupHints.has(st.id);
      const isGracaRing = engine.groupEvent && engine.groupEvent.id === 'dona_graca' && st.id === 'phone';

      const palette = {
        phone: '#1565c0',
        remote_pc: '#283593',
        walkin_desk: '#00695c',
        repair_bench: '#e65100',
        pickup: '#4e342e',
        coffee: '#6d4c41',
        csi: '#b71c1c',
        core: '#4527a0',
        dept: '#2e7d32',
        boss_audio: '#1565c0',
        boss_camera: '#6a1b9a',
        boss_network: '#00838f',
        boss_laptop: '#c62828',
        boss_coffee: '#5d4037'
      };
      const bg = isGracaRing ? '#b71c1c' : palette[st.kind] || '#37474f';
      const shakeX = isGracaRing && !this.reducedMotion ? Math.sin(this.time * 42) * 3 : 0;

      ctx.save();
      if (isUrgent || isPickupHint || isGracaRing) {
        const pulse = 0.65 + 0.35 * Math.sin(this.time * 5.5);
        ctx.strokeStyle = isGracaRing
          ? `rgba(255, 82, 82, ${pulse})`
          : isUrgent
            ? `rgba(255, 213, 79, ${pulse})`
            : `rgba(64, 196, 255, ${pulse})`;
        ctx.lineWidth = 4.5;
        roundRect(ctx, px + 2 + shakeX, py + 2, TILE_SIZE - 4, TILE_SIZE - 4, 12, false, true, ctx.strokeStyle, null, 4.5);
      }

      roundRect(ctx, px + 6 + shakeX, py + 6, TILE_SIZE - 12, TILE_SIZE - 12, 10, true, true, '#ffffff', bg, 2.2);

      ctx.font = '24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(st.icon, px + TILE_SIZE / 2 + shakeX, py + 34);

      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(st.label, px + TILE_SIZE / 2 + shakeX, py + 52);

      if (isUrgent || isPickupHint) {
        const bob = this.reducedMotion ? 0 : Math.sin(this.time * 5.5) * 4;
        const badgeText = isUrgent ? '!' : '▼';
        ctx.fillStyle = isUrgent ? '#ffca28' : '#29b6f6';
        ctx.beginPath();
        ctx.arc(px + TILE_SIZE - 10, py + 8 + bob, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#111827';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.fillText(badgeText, px + TILE_SIZE - 10, py + 12 + bob);
      }
      ctx.restore();
    }
  }

  _drawCallCenterColleagues(ctx, engine) {
    for (const col of engine.remoteColleagues) {
      const cx = col.x * TILE_SIZE;
      const cy = col.y * TILE_SIZE;
      ctx.fillStyle = '#263238';
      ctx.fillRect(cx - 18, cy - 28, 36, 12);
      ctx.fillStyle = '#4fc3f7';
      ctx.fillRect(cx - 14, cy - 26, 28, 7);

      drawCartoonCharacter(ctx, cx, cy, col.character, {
        time: this.time + col.animPhase * 0.2,
        reducedMotion: this.reducedMotion,
        facing: col.facing || 'up',
        walkCycle: Math.sin(col.animPhase) * 0.3,
        isPlayer: false,
        seated: true,
        mood: col.mood || 'normal',
        isSpeaking: Boolean(col.bubble)
      });
    }
  }

  _drawItTeamNpcs(ctx, engine) {
    if (!engine.level.unlockedZones.includes('it_wings')) return;
    this._drawNpc(ctx, 14.2 * TILE_SIZE, 5.5 * TILE_SIZE, '#111827', 'CSI', true);
    this._drawNpc(ctx, 14.2 * TILE_SIZE, 8.3 * TILE_SIZE, '#512da8', 'CORE', false);
  }

  _drawBossCeoAndRadioCrew(ctx, engine) {
    const cx = 8.5 * TILE_SIZE;
    const cy = 2.65 * TILE_SIZE;
    const bounce = this.reducedMotion ? 0 : Math.sin(this.time * 3) * 1.5;
    ctx.save();
    roundRect(ctx, cx - 19, cy - 6 + bounce, 38, 27, 9, true, true, '#111827', '#1a237e', 2.2);
    ctx.fillStyle = '#d32f2f';
    ctx.fillRect(cx - 3.5, cy - 2 + bounce, 7, 17);
    ctx.fillStyle = '#f2c29b';
    ctx.beginPath();
    ctx.arc(cx, cy - 18 + bounce, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.fillStyle = '#cfd8dc';
    ctx.beginPath();
    ctx.arc(cx, cy - 22 + bounce, 13.5, Math.PI, Math.PI * 2);
    ctx.fill();

    // Cartoon CEO eyes
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 4.5, cy - 17 + bounce, 3, 0, Math.PI * 2);
    ctx.arc(cx + 4.5, cy - 17 + bounce, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(cx - 4.5, cy - 17 + bounce, 1.5, 0, Math.PI * 2);
    ctx.arc(cx + 4.5, cy - 17 + bounce, 1.5, 0, Math.PI * 2);
    ctx.fill();

    const phase = getCurrentBossPhase(engine.boss);
    if (phase && phase.id === 'camera') {
      // Hilarious reindeer antlers & glowing red nose during Camera bug!
      ctx.strokeStyle = '#795548';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy - 30 + bounce);
      ctx.lineTo(cx - 14, cy - 41 + bounce);
      ctx.moveTo(cx + 8, cy - 30 + bounce);
      ctx.lineTo(cx + 14, cy - 41 + bounce);
      ctx.stroke();
      ctx.fillStyle = '#ff1744';
      ctx.beginPath();
      ctx.arc(cx, cy - 14 + bounce, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#ffd54f';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CEO', cx, cy - 36 + bounce);
    ctx.restore();

    engine.remoteColleagues.forEach((col, i) => {
      const rx = (1.6 + i * 1.15) * TILE_SIZE;
      const ry = 8.5 * TILE_SIZE;
      ctx.save();
      ctx.fillStyle = 'rgba(26, 35, 126, 0.88)';
      ctx.beginPath();
      ctx.arc(rx, ry, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd54f';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
      drawCartoonCharacter(ctx, rx, ry + 4, col.character, {
        time: this.time + i,
        reducedMotion: this.reducedMotion,
        facing: 'down',
        isPlayer: false,
        mini: true,
        happy: engine.state === 'victory',
        isSpeaking: Boolean(col.bubble)
      });
    });
  }

  _drawNpc(ctx, x, y, shirtColor, label, sunglasses = false) {
    const bounce = this.reducedMotion ? 0 : Math.sin(this.time * 3.5 + x) * 1.5;
    ctx.save();
    roundRect(ctx, x - 14, y - 4 + bounce, 28, 23, 7, true, true, '#111827', shirtColor, 2.2);
    ctx.fillStyle = '#f2c29b';
    ctx.beginPath();
    ctx.arc(x, y - 14 + bounce, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    if (sunglasses) {
      ctx.fillStyle = '#111827';
      ctx.fillRect(x - 10, y - 17 + bounce, 8.5, 4.5);
      ctx.fillRect(x + 1.5, y - 17 + bounce, 8.5, 4.5);
    } else {
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(x - 4, y - 14 + bounce, 1.8, 0, Math.PI * 2);
      ctx.arc(x + 4, y - 14 + bounce, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#d32f2f';
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 22 + bounce);
    ctx.lineTo(x + 11, y - 22 + bounce);
    ctx.lineTo(x + 4, y - 36 + bounce);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 12, y - 25 + bounce, 24, 4.5);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x, y + 32);
    ctx.restore();
  }

  _drawMovePath(ctx, path) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 213, 79, 0.78)';
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    path.forEach((pt, idx) => {
      const px = pt.x * TILE_SIZE;
      const py = pt.y * TILE_SIZE;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();
    const last = path[path.length - 1];
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath();
    ctx.arc(last.x * TILE_SIZE, last.y * TILE_SIZE, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawWorkProgress(ctx, engine) {
    let ratio = 0;
    if (engine.player.activeWork.isBoss && engine.boss) {
      const phase = getCurrentBossPhase(engine.boss);
      if (phase) ratio = engine.boss.workProgress / phase.duration;
    } else {
      const t = engine.tickets.find((tk) => tk.id === engine.player.activeWork.ticketId);
      const step = getCurrentStep(t);
      if (step) ratio = t.progress / step.duration;
    }
    ratio = Math.max(0, Math.min(1, ratio));

    const px = engine.player.x * TILE_SIZE;
    const py = engine.player.y * TILE_SIZE - 54;
    ctx.save();
    roundRect(ctx, px - 28, py - 7, 56, 14, 7, true, true, '#111827', '#263238');
    roundRect(ctx, px - 26, py - 5, 52 * ratio, 10, 5, true, false, null, '#66bb6a');
    ctx.restore();
  }

  _drawSnow(ctx, dt) {
    const vw = this.viewWidth;
    const vh = this.viewHeight;
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (const f of this.snowflakes) {
      if (!this.reducedMotion) {
        f.y += f.speed * dt;
        f.x += Math.sin(this.time + f.r) * f.drift * dt;
        if (f.y > vh) {
          f.y = -6;
          f.x = (f.x + 137) % vw;
        }
        if (f.x < 0) f.x += vw;
        if (f.x > vw) f.x -= vw;
      }
      ctx.beginPath();
      ctx.arc(f.x % vw, f.y % vh, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawBubbleScreenSpace(ctx, bubble) {
    const { sx, sy } = worldToScreen(this.camera, bubble.x * TILE_SIZE, bubble.y * TILE_SIZE);
    const vw = this.viewWidth;
    const vh = this.viewHeight;
    // Skip bubbles far off-screen for non-player speakers so mobile stays clean
    if (bubble.owner !== 'player' && bubble.owner !== 'phone' && (sx < -60 || sx > vw + 60 || sy < -40 || sy > vh + 40)) {
      return;
    }

    ctx.save();
    ctx.font = 'bold 12px system-ui, sans-serif';
    const maxW = Math.min(248, vw - 24);
    const words = bubble.text.split(' ');
    const lines = [];
    let current = '';
    for (const w of words) {
      const test = current ? `${current} ${w}` : w;
      if (ctx.measureText(test).width > maxW - 18 && current) {
        lines.push(current);
        current = w;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const textW = Math.max(...lines.map((l) => ctx.measureText(l).width));
    const boxW = Math.min(maxW, Math.max(84, textW + 20));
    const boxH = lines.length * 16 + 14;

    let bx = sx - boxW / 2;
    let by = sy - boxH - 12;
    bx = Math.max(8, Math.min(vw - boxW - 8, bx));
    by = Math.max(8, Math.min(vh - boxH - 10, by));

    const bgByStyle = {
      speech: '#ffffff',
      thought: '#fff8e1',
      swear: '#ffebee',
      alert: '#fff3e0',
      success: '#e8f5e9',
      info: '#e3f2fd'
    };
    const borderByStyle = {
      speech: '#111827',
      thought: '#f57f17',
      swear: '#b71c1c',
      alert: '#e65100',
      success: '#1b5e20',
      info: '#0d47a1'
    };

    const bg = bgByStyle[bubble.style] || '#ffffff';
    const border = borderByStyle[bubble.style] || '#111827';

    roundRect(ctx, bx, by, boxW, boxH, 10, true, true, border, bg, 2.2);

    ctx.fillStyle = bg;
    ctx.beginPath();
    const tailX = Math.max(bx + 14, Math.min(bx + boxW - 14, sx));
    ctx.moveTo(tailX - 6, by + boxH - 1);
    ctx.lineTo(tailX + 6, by + boxH - 1);
    ctx.lineTo(tailX, by + boxH + 7);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tailX - 6, by + boxH);
    ctx.lineTo(tailX, by + boxH + 7);
    ctx.lineTo(tailX + 6, by + boxH);
    ctx.stroke();

    ctx.fillStyle = '#111827';
    ctx.textAlign = 'center';
    lines.forEach((line, idx) => {
      ctx.fillText(line, bx + boxW / 2, by + 18 + idx * 16);
    });
    ctx.restore();
  }
}
