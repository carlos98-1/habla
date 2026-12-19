// Achievements: encouraging milestones, never guilt.
import { S, streak, totalXP } from './store.js';
import { mastered } from './srs.js';
import { UNITS, ITEMS } from './course.js';

const learnedCount = () => Object.keys(S.cards).filter((id) => ITEMS[id]).length;
const masteredCount = () => Object.entries(S.cards).filter(([id, c]) => ITEMS[id] && mastered(c)).length;
const unitsDone = () => UNITS.filter((u) => S.tested[u.id] || u.nodes.every((n) => S.done[n.id])).length;
const goalDays = () => Object.values(S.days).filter((d) => d.xp >= S.goal).length;

export const ACH = [
  { id: 'first', name: 'Primeros pasos', desc: 'Finish your first lesson', icon: 'star', test: () => Object.keys(S.done).length >= 1 },
  { id: 'streak3', name: 'On a roll', desc: '3-day streak', icon: 'flame', test: () => streak() >= 3 },
  { id: 'streak7', name: 'Una semana', desc: '7-day streak', icon: 'flame', test: () => streak() >= 7 },
  { id: 'streak30', name: 'Unstoppable', desc: '30-day streak', icon: 'flame', test: () => streak() >= 30 },
  { id: 'words50', name: 'Wordsmith', desc: 'Learn 50 words & phrases', icon: 'book2', test: () => learnedCount() >= 50 },
  { id: 'words150', name: 'Bookworm', desc: 'Learn 150 words & phrases', icon: 'book2', test: () => learnedCount() >= 150 },
  { id: 'master25', name: 'Long-term memory', desc: 'Master 25 items (3+ weeks strong)', icon: 'brain', test: () => masteredCount() >= 25 },
  { id: 'perfect', name: '¡Perfecto!', desc: 'A lesson with zero mistakes', icon: 'sparkle', test: () => S.counts.perfect >= 1 },
  { id: 'perfect10', name: 'Sharpshooter', desc: '10 flawless lessons', icon: 'target', test: () => S.counts.perfect >= 10 },
  { id: 'speak', name: 'Chatterbox', desc: '20 speaking exercises right', icon: 'mic', test: () => S.counts.speak >= 20 },
  { id: 'listen', name: 'All ears', desc: '30 listening exercises right', icon: 'headphones', test: () => S.counts.listen >= 30 },
  { id: 'review', name: 'Memory keeper', desc: '100 spaced reviews', icon: 'redo', test: () => S.counts.reviews >= 100 },
  { id: 'unit', name: 'Unit cleared', desc: 'Complete a whole unit', icon: 'trophy', test: () => unitsDone() >= 1 },
  { id: 'unit6', name: 'Halfway there', desc: 'Complete 6 units', icon: 'trophy', test: () => unitsDone() >= 6 },
  { id: 'goal7', name: 'Goal getter', desc: 'Hit your daily goal on 7 days', icon: 'target', test: () => goalDays() >= 7 },
  { id: 'xp1000', name: 'Mil', desc: 'Earn 1,000 XP', icon: 'bolt', test: () => totalXP() >= 1000 },
  { id: 'owl', name: 'Night owl', desc: 'Study after 10pm', icon: 'moon', test: () => new Date().getHours() >= 22 && S._justStudied },
  { id: 'lark', name: 'Early bird', desc: 'Study before 7am', icon: 'sun', test: () => new Date().getHours() < 7 && S._justStudied },
];

// Returns newly unlocked achievements.
export function checkAchievements() {
  const fresh = [];
  for (const a of ACH) if (!S.ach[a.id] && a.test()) { S.ach[a.id] = Date.now(); fresh.push(a); }
  return fresh;
}
