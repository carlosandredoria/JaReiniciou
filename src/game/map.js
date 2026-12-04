export const GRID_COLS = 16;
export const GRID_ROWS = 10;
export const TILE_SIZE = 64;

export const MAIN_STATIONS = [
  // Helpdesk Office (unlocked in Phase 1+)
  { id: 'coffee', kind: 'coffee', label: 'Café Natal', x: 1, y: 5, zone: 'helpdesk', icon: '☕' },
  { id: 'phone', kind: 'phone', label: 'Telefones', x: 2, y: 6, zone: 'helpdesk', icon: '📞' },
  { id: 'remote_pc', kind: 'remote_pc', label: 'PC Ninja RMM', x: 4, y: 6, zone: 'helpdesk', icon: '🖥️' },
  { id: 'walkin_desk', kind: 'walkin_desk', label: 'Balcão IT', x: 5, y: 8, zone: 'helpdesk', icon: '🛎️' },
  { id: 'repair_bench', kind: 'repair_bench', label: 'Bancada', x: 7, y: 6, zone: 'helpdesk', icon: '🔧' },
  { id: 'pickup_tools', kind: 'pickup', item: 'tools', label: 'Ferramentas', x: 6, y: 4, zone: 'helpdesk', icon: '🧰' },
  { id: 'pickup_usb', kind: 'pickup', item: 'usb', label: 'Pen USB', x: 7, y: 4, zone: 'helpdesk', icon: '💾' },
  { id: 'pickup_dongle', kind: 'pickup', item: 'dongle', label: 'Dongle Apple', x: 8, y: 4, zone: 'helpdesk', icon: '🔌' },
  { id: 'pickup_admin_form', kind: 'pickup', item: 'admin_form', label: 'Pedido Admin', x: 7, y: 8, zone: 'it_wings', icon: '📋' },
  { id: 'pickup_pms_logs', kind: 'pickup', item: 'pms_logs', label: 'Logs PMS', x: 8, y: 8, zone: 'it_wings', icon: '📊' },

  // CSI & CORE Wings (unlocked in Phase 3+)
  { id: 'station_csi', kind: 'csi', label: 'CSI Segurança', x: 13, y: 5, zone: 'it_wings', icon: '🛡️' },
  { id: 'station_core', kind: 'core', label: 'CORE Host PMS', x: 13, y: 8, zone: 'it_wings', icon: '🏨' },

  // Hotel Departments (unlocked in Phase 4+)
  { id: 'dept_reception', kind: 'dept', dept: 'reception', label: 'Receção', x: 2, y: 1, zone: 'hotel', icon: '🛎️' },
  { id: 'dept_marketing', kind: 'dept', dept: 'marketing', label: 'Marketing (Mac!)', x: 6, y: 1, zone: 'hotel', icon: '🍎' },
  { id: 'dept_hr', kind: 'dept', dept: 'hr', label: 'Rec. Humanos', x: 10, y: 1, zone: 'hotel', icon: '👥' },
  { id: 'dept_finance', kind: 'dept', dept: 'finance', label: 'Financeiro', x: 13, y: 1, zone: 'hotel', icon: '💶' }
];

export const BOSS_STATIONS = [
  { id: 'boss_audio', kind: 'boss_audio', label: 'Áudio / Som', x: 4, y: 4, zone: 'ceo_office', icon: '🎧' },
  { id: 'boss_camera', kind: 'boss_camera', label: 'Câmara / Filtro', x: 12, y: 4, zone: 'ceo_office', icon: '📷' },
  { id: 'boss_network', kind: 'boss_network', label: 'Cabo Ethernet', x: 4, y: 7, zone: 'ceo_office', icon: '🌐' },
  { id: 'boss_laptop', kind: 'boss_laptop', label: 'Teams do CEO', x: 8, y: 5, zone: 'ceo_office', icon: '💻' },
  { id: 'boss_coffee', kind: 'boss_coffee', label: 'Café Coragem', x: 12, y: 7, zone: 'ceo_office', icon: '☕' }
];

export const CALL_CENTER_SEATS = [
  { x: 1.5, y: 8.2 },
  { x: 2.7, y: 8.2 },
  { x: 3.9, y: 8.2 }
];

export function createMapGrid(unlockedZones = ['helpdesk']) {
  const isBoss = unlockedZones.includes('ceo_office');
  const grid = Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill('.'));

  // Outer perimeter walls
  for (let x = 0; x < GRID_COLS; x++) {
    grid[0][x] = '#';
    grid[GRID_ROWS - 1][x] = '#';
  }
  for (let y = 0; y < GRID_ROWS; y++) {
    grid[y][0] = '#';
    grid[y][GRID_COLS - 1] = '#';
  }

  if (isBoss) {
    // CEO executive desk & giant Christmas tree decoration obstacles
    grid[2][7] = '#';
    grid[2][8] = '#';
    grid[2][9] = '#';
    grid[3][7] = '#';
    grid[3][8] = '#';
    grid[3][9] = '#';
    grid[1][13] = '#';
    grid[1][14] = '#';
    grid[2][14] = '#';

    for (const s of BOSS_STATIONS) {
      grid[s.y][s.x] = 'S';
    }
    return {
      cols: GRID_COLS,
      rows: GRID_ROWS,
      grid,
      stations: BOSS_STATIONS.map((s) => ({ ...s, locked: false })),
      spawn: { x: 8, y: 7.5 },
      isBoss: true
    };
  }

  // Horizontal divider between Hotel Corridor (y 1..2) and IT Floor (y 4..8) at y = 3
  for (let x = 1; x < GRID_COLS - 1; x++) {
    grid[3][x] = '#';
  }
  // Open doorway to Hotel Corridor at x = 4 and x = 11 when 'hotel' zone is unlocked
  if (unlockedZones.includes('hotel')) {
    grid[3][4] = '.';
    grid[3][11] = '.';
  }

  // Vertical divider between Helpdesk (x 1..9) and CSI/CORE Wings (x 11..14) at x = 10
  for (let y = 4; y < GRID_ROWS - 1; y++) {
    grid[y][10] = '#';
  }
  // Open doorway to CSI/CORE at y = 6 when 'it_wings' is unlocked
  if (unlockedZones.includes('it_wings')) {
    grid[6][10] = '.';
  }

  // Call center colleague desk row at bottom-left (x 1..4, y 8)
  for (let x = 1; x <= 4; x++) {
    grid[8][x] = '#';
  }

  // Place stations
  const stations = MAIN_STATIONS.map((s) => {
    const locked = !unlockedZones.includes(s.zone);
    grid[s.y][s.x] = 'S';
    return { ...s, locked };
  });

  return {
    cols: GRID_COLS,
    rows: GRID_ROWS,
    grid,
    stations,
    spawn: { x: 5, y: 6 },
    isBoss: false
  };
}

export function isWalkable(mapData, gx, gy) {
  if (gx < 0 || gy < 0 || gx >= mapData.cols || gy >= mapData.rows) return false;
  return mapData.grid[gy][gx] === '.';
}

export function canMoveToPosition(mapData, px, py, radius = 0.28) {
  const checks = [
    [px - radius, py - radius],
    [px + radius, py - radius],
    [px - radius, py + radius],
    [px + radius, py + radius]
  ];
  for (const [cx, cy] of checks) {
    const gx = Math.floor(cx);
    const gy = Math.floor(cy);
    if (!isWalkable(mapData, gx, gy)) return false;
  }
  return true;
}

export function findStationAt(mapData, gx, gy) {
  return mapData.stations.find((s) => s.x === gx && s.y === gy) || null;
}

export function getNearestInteractableStation(mapData, px, py, maxDist = 1.55) {
  let best = null;
  let bestDist = maxDist;
  for (const station of mapData.stations) {
    if (station.locked) continue;
    const dx = station.x + 0.5 - px;
    const dy = station.y + 0.5 - py;
    const dist = Math.hypot(dx, dy);
    if (dist <= bestDist) {
      bestDist = dist;
      best = station;
    }
  }
  return best;
}

/**
 * BFS pathfinding on the tile grid.
 * If target is a station or blocked tile, finds the closest reachable walkable neighbor.
 */
export function findPath(mapData, startX, startY, targetX, targetY) {
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  const tx = Math.max(0, Math.min(mapData.cols - 1, Math.floor(targetX)));
  const ty = Math.max(0, Math.min(mapData.rows - 1, Math.floor(targetY)));

  if (!isWalkable(mapData, sx, sy)) return [];

  const goalCandidates = [];
  if (isWalkable(mapData, tx, ty)) {
    goalCandidates.push([tx, ty]);
  } else {
    // First check immediate cardinal neighbors (ideal when clicking directly on a station)
    const dirs = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0]
    ];
    for (const [dx, dy] of dirs) {
      const nx = tx + dx;
      const ny = ty + dy;
      if (isWalkable(mapData, nx, ny)) {
        goalCandidates.push([nx, ny]);
      }
    }
    // If still blocked (e.g. tapped a wall/corner on a phone), expand search radius up to 2 tiles
    if (goalCandidates.length === 0) {
      for (let rad = 1; rad <= 2 && goalCandidates.length === 0; rad++) {
        for (let dy = -rad; dy <= rad; dy++) {
          for (let dx = -rad; dx <= rad; dx++) {
            const nx = tx + dx;
            const ny = ty + dy;
            if (isWalkable(mapData, nx, ny)) {
              goalCandidates.push([nx, ny]);
            }
          }
        }
      }
    }
  }

  if (goalCandidates.length === 0) return [];

  const goalSet = new Set(goalCandidates.map(([x, y]) => `${x},${y}`));
  const startKey = `${sx},${sy}`;
  if (goalSet.has(startKey)) {
    return [{ x: sx + 0.5, y: sy + 0.5 }];
  }

  const queue = [[sx, sy]];
  const visited = new Set([startKey]);
  const parent = new Map();
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  let foundKey = null;
  while (queue.length > 0) {
    const [cx, cy] = queue.shift();
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      const key = `${nx},${ny}`;
      if (visited.has(key) || !isWalkable(mapData, nx, ny)) continue;
      visited.add(key);
      parent.set(key, `${cx},${cy}`);
      if (goalSet.has(key)) {
        foundKey = key;
        break;
      }
      queue.push([nx, ny]);
    }
    if (foundKey) break;
  }

  if (!foundKey) return [];

  const path = [];
  let cur = foundKey;
  while (cur && cur !== startKey) {
    const [x, y] = cur.split(',').map(Number);
    path.push({ x: x + 0.5, y: y + 0.5 });
    cur = parent.get(cur);
  }
  path.reverse();
  return path;
}
