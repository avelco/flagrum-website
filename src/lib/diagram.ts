// Range / area diagrams, ported from the game client so they are drawn exactly the same:
//   apps/web/src/features/progress/windows.ts (rangeDiagram, areaDiagram)
//   packages/game-core/src/combat/area.ts (areaCells)
import type { Area, Spell } from './game';

export type DiagramCell = 'caster' | 'reach' | 'area' | 'center' | 'empty';
export interface Diagram {
  radius: number;
  cells: DiagramCell[];
}

interface Cell {
  x: number;
  y: number;
}

/** Largest half-side of a diagram (farther cells are clipped), as in the game. */
const MAX_RADIUS = 5;

/** Cells hit by `area` when cast from `from` onto `center` (the game's `areaCells`). */
function areaCells(area: Area, from: Cell, center: Cell): Cell[] {
  const { shape, size } = area;
  if (shape === 'point') return [{ x: center.x, y: center.y }];
  // The preview always faces up, so the two wings of a sweep are horizontal.
  if (shape === 'sweep') {
    return Array.from({ length: size * 2 + 1 }, (_, i) => ({ x: center.x + i - size, y: center.y }));
  }
  if (shape === 'line') {
    const dx = center.x - from.x;
    const dy = center.y - from.y;
    let d: Cell | null = null;
    if (dx !== 0 || dy !== 0) {
      if (Math.abs(dx) > Math.abs(dy)) d = { x: Math.sign(dx), y: 0 };
      else if (Math.abs(dy) > Math.abs(dx)) d = { x: 0, y: Math.sign(dy) };
      else d = { x: Math.sign(dx), y: Math.sign(dy) };
    }
    const cells: Cell[] = [];
    for (let k = 0; k <= (d ? size : 0); k++) {
      cells.push({ x: center.x + (d?.x ?? 0) * k, y: center.y + (d?.y ?? 0) * k });
    }
    return cells;
  }
  const cells: Cell[] = [];
  for (let dy = -size; dy <= size; dy++) {
    for (let dx = -size; dx <= size; dx++) {
      const manhattan = Math.abs(dx) + Math.abs(dy);
      const inside =
        shape === 'cross'
          ? dx === 0 || dy === 0
          : shape === 'circle'
            ? manhattan <= size
            : shape === 'ring'
              ? manhattan === size
              : true; // square
      if (inside) cells.push({ x: center.x + dx, y: center.y + dy });
    }
  }
  return cells;
}

// Same distance rules as castDistance in game-core, including diagonal steps.
export function rangeDiagram(spell: Pick<Spell, 'target' | 'range' | 'cast'>): Diagram {
  const self = spell.target === 'self';
  const radius = self ? 1 : Math.min(MAX_RADIUS, Math.max(1, spell.range.max));
  const cells: DiagramCell[] = [];
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      const dx = Math.abs(x);
      const dy = Math.abs(y);
      const aligned = spell.cast === 'line' ? !dx || !dy : spell.cast === 'diagonal' ? dx === dy : true;
      const d = spell.cast === 'diagonal' ? dx : dx + dy;
      if (!dx && !dy) cells.push('caster');
      else if (!self && aligned && d >= spell.range.min && d <= spell.range.max) cells.push('reach');
      else cells.push('empty');
    }
  }
  return { radius, cells };
}

/** Area of effect around the target cell (a line is drawn as cast upwards, like the game). */
export function areaDiagram(area: Area): Diagram {
  const radius = Math.min(MAX_RADIUS, Math.max(1, area.size));
  const inside = new Set(
    areaCells(area, { x: 0, y: radius + 1 }, { x: 0, y: 0 }).map((c) => `${c.x},${c.y}`),
  );
  const cells: DiagramCell[] = [];
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      if (x === 0 && y === 0) cells.push('center');
      else cells.push(inside.has(`${x},${y}`) ? 'area' : 'empty');
    }
  }
  return { radius, cells };
}
