// FSRS-4.5 spaced repetition: each card has stability S (days until recall drops to 90%) and difficulty D (1–10).
// Grades: 1 = again (wrong), 2 = hard (needed help), 3 = good, 4 = easy.

const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461,
  2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5, FACTOR = 19 / 81, RETENTION = 0.9, DAY = 864e5;
const clampD = (d) => Math.min(10, Math.max(1, d));

export const retrievability = (card, now = Date.now()) => {
  if (!card || !card.last) return 0;
  const t = Math.max(0, (now - card.last) / DAY);
  return Math.pow(1 + FACTOR * t / card.s, DECAY);
};
const interval = (s) => Math.max(1, Math.round(s / FACTOR * (Math.pow(RETENTION, 1 / DECAY) - 1)));
const initD = (g) => clampD(W[4] - (g - 3) * W[5]);

export function review(card, grade, now = Date.now()) {
  const c = card ? { ...card } : { reps: 0, lapses: 0, right: 0, wrong: 0, seen: now };
  if (!c.reps || !c.s) {
    c.s = W[grade - 1];
    c.d = initD(grade);
  } else {
    const r = retrievability(c, now);
    const d0 = initD(4);
    const nd = c.d - W[6] * (grade - 3);
    c.d = clampD(W[7] * d0 + (1 - W[7]) * nd);
    if (grade === 1) {
      c.s = Math.min(c.s, W[11] * Math.pow(c.d, -W[12]) * (Math.pow(c.s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
    } else {
      const hard = grade === 2 ? W[15] : 1, easy = grade === 4 ? W[16] : 1;
      // Same-day repeats barely change stability.
      const sameDay = (now - c.last) < DAY / 3;
      const growth = Math.exp(W[8]) * (11 - c.d) * Math.pow(c.s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * hard * easy;
      c.s = sameDay ? c.s * (1 + Math.min(growth, 0.15)) : c.s * (1 + growth);
    }
  }
  c.s = Math.max(0.1, c.s);
  c.reps = (c.reps || 0) + 1;
  if (grade === 1) { c.lapses = (c.lapses || 0) + 1; c.wrong = (c.wrong || 0) + 1; c.lastWrong = now; }
  else c.right = (c.right || 0) + 1;
  c.last = now;
  // Wrong answers come back soon (later today); otherwise schedule by stability.
  c.due = grade === 1 ? now + 10 * 60 * 1000 : now + interval(c.s) * DAY;
  return c;
}

// Seed a card as already known (placement / test-out).
export function seed(now = Date.now(), spreadDays = 7) {
  const s = 4 + Math.random() * 3;
  return { s, d: 5, reps: 1, lapses: 0, right: 1, wrong: 0, seen: now, last: now - Math.random() * DAY,
    due: now + (1 + Math.random() * spreadDays) * DAY, seeded: true };
}

export const isDue = (c, now = Date.now()) => c && c.due <= now;
export const mastered = (c) => c && c.s >= 21;
export const nextDueText = (c, now = Date.now()) => {
  const d = (c.due - now) / DAY;
  if (d <= 0) return 'now';
  if (d < 1) return 'today';
  if (d < 2) return 'tomorrow';
  if (d < 30) return `in ${Math.round(d)} days`;
  return `in ${Math.round(d / 30)} months`;
};
