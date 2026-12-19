// Builds the course index from the content files: units → path nodes (bite-size lessons) → items & fills.
import A from './course-a.js';
import B from './course-b.js';
import { display, norm, addVocab, finaliseVocab, expand } from './text.js';

export const UNITS = [...A, ...B];
export const ITEMS = {};   // id → item
export const FILLS = {};   // id → fill
export const TIPS = {};    // id → tip (with unit)
export const NODES = [];   // ordered lesson nodes along the path

const MAX_PER_NODE = 4;

for (const [ui, u] of UNITS.entries()) {
  u.index = ui;
  u.nodes = [];
  u.itemIds = [];
  u.fillIds = [];
  for (const t of u.tips || []) TIPS[t.id] = { ...t, unit: u.id };
  for (const [li, l] of u.lessons.entries()) {
    const ids = [];
    for (const [es, en, note] of l.items) {
      const id = 'i:' + norm(display(es), 'es');
      if (!ITEMS[id]) {
        const words = norm(display(es), 'es').split(' ').length;
        ITEMS[id] = { id, es, en, note, unit: u.id, kind: words <= 2 ? 'word' : 'phrase' };
        u.itemIds.push(id);
      }
      ids.push(id);
      addVocab('es', es); addVocab('en', en);
    }
    const fids = [];
    for (const f of l.fills || []) {
      const id = 'f:' + norm(f.s.replace('___', expand(f.a)[0]), 'es');
      FILLS[id] = { ...f, id, unit: u.id };
      fids.push(id); u.fillIds.push(id);
      addVocab('es', f.a);
    }
    // Split each lesson into bite-size nodes of ≤4 new items.
    const parts = Math.max(1, Math.ceil(ids.length / MAX_PER_NODE));
    const size = Math.ceil(ids.length / parts);
    for (let p = 0; p < parts; p++) {
      const node = {
        id: `${u.id}-${li + 1}${parts > 1 ? String.fromCharCode(97 + p) : ''}`,
        unit: u.id, title: l.title, part: parts > 1 ? p + 1 : 0, parts,
        tip: p === 0 ? l.tip : null,
        items: ids.slice(p * size, (p + 1) * size),
        fills: fids.filter((_, i) => i % parts === p),
      };
      u.nodes.push(node);
      NODES.push(node);
    }
  }
}
NODES.forEach((n, i) => { n.index = i; });
finaliseVocab();

export const unitById = (id) => UNITS.find((u) => u.id === id);
export const nodeById = (id) => NODES.find((n) => n.id === id);
export const isItem = (id) => id.startsWith('i:');
export const entry = (id) => ITEMS[id] || FILLS[id];
