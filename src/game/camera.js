import { GRID_COLS, GRID_ROWS, TILE_SIZE } from './map.js';

export const WORLD_WIDTH = GRID_COLS * TILE_SIZE;
export const WORLD_HEIGHT = GRID_ROWS * TILE_SIZE;

/**
 * Returns the active playable bounding box (in world pixels) for the unlocked zones,
 * so mobile portrait cameras never waste screen space showing locked black rooms.
 */
export function getPlayableWorldBounds(unlockedZones = ['helpdesk']) {
  if (unlockedZones.includes('ceo_office')) {
    return { minX: 0, minY: 0, maxX: WORLD_WIDTH, maxY: WORLD_HEIGHT };
  }
  const hasWings = unlockedZones.includes('it_wings');
  const hasHotel = unlockedZones.includes('hotel');

  return {
    minX: 0,
    minY: hasHotel ? 0 : 3 * TILE_SIZE,
    maxX: hasWings ? WORLD_WIDTH : 11 * TILE_SIZE,
    maxY: WORLD_HEIGHT
  };
}

/**
 * Computes camera viewport transform (zoom + world origin offset) for any
 * canvas CSS viewport size (portrait phone, tablet, or desktop landscape).
 */
export function computeCamera({
  viewWidth,
  viewHeight,
  targetWorldX,
  targetWorldY,
  unlockedZones = ['helpdesk'],
  prevCam = null,
  lerp = 1.0
}) {
  const vw = Math.max(240, viewWidth || WORLD_WIDTH);
  const vh = Math.max(200, viewHeight || WORLD_HEIGHT);
  const bounds = getPlayableWorldBounds(unlockedZones);
  const boundsW = bounds.maxX - bounds.minX;
  const boundsH = bounds.maxY - bounds.minY;

  const isPortrait = vh > vw * 0.92 || vw <= 720;

  let zoom;
  if (isPortrait) {
    // Show ~6.5-8 tiles horizontally on smartphones so characters & stations are BIG and easy to tap!
    const desiredVisibleCols = Math.min(boundsW / TILE_SIZE, vw < 420 ? 6.6 : 7.8);
    zoom = vw / (desiredVisibleCols * TILE_SIZE);
    // Never zoom out past fitting the height of the active playable area cleanly
    const minZoomForHeight = vh / boundsH;
    zoom = Math.max(zoom, Math.min(minZoomForHeight, 1.35));
    zoom = Math.max(0.75, Math.min(1.65, zoom));
  } else {
    // Desktop landscape: fit the whole playable area crisply with comfortable padding
    zoom = Math.min(vw / boundsW, vh / boundsH);
  }

  const visibleW = vw / zoom;
  const visibleH = vh / zoom;

  let desiredX;
  let desiredY;

  if (visibleW >= boundsW) {
    // Center horizontally when the entire playable width fits
    desiredX = bounds.minX - (visibleW - boundsW) / 2;
  } else {
    desiredX = targetWorldX - visibleW / 2;
    desiredX = Math.max(bounds.minX, Math.min(bounds.maxX - visibleW, desiredX));
  }

  if (visibleH >= boundsH) {
    desiredY = bounds.minY - (visibleH - boundsH) / 2;
  } else {
    desiredY = targetWorldY - visibleH / 2;
    desiredY = Math.max(bounds.minY, Math.min(bounds.maxY - visibleH, desiredY));
  }

  let x = desiredX;
  let y = desiredY;
  if (prevCam && lerp < 1.0) {
    const t = Math.max(0.05, Math.min(1, lerp));
    x = prevCam.x + (desiredX - prevCam.x) * t;
    y = prevCam.y + (desiredY - prevCam.y) * t;
  }

  return {
    x,
    y,
    zoom,
    viewWidth: vw,
    viewHeight: vh,
    isPortrait,
    bounds
  };
}

export function screenToWorld(camera, screenX, screenY) {
  const wx = camera.x + screenX / camera.zoom;
  const wy = camera.y + screenY / camera.zoom;
  return {
    wx,
    wy,
    tx: wx / TILE_SIZE,
    ty: wy / TILE_SIZE
  };
}

export function worldToScreen(camera, worldX, worldY) {
  return {
    sx: (worldX - camera.x) * camera.zoom,
    sy: (worldY - camera.y) * camera.zoom
  };
}
