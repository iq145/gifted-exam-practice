// Untimed practice, one set per exam topic. Each list is ordered easy to hard in three levels.
// Raise a topic's `version` when you reorder or remove questions, so saved answers don't land on the wrong one.
import verbal from './verbal.js?v=7';
import series from './series.js?v=7';
import analogies from './analogies.js?v=7';
import logic from './logic.js?v=7';
import math from './math.js?v=7';
import shapes from './shapes.js?v=7';

// Question positions of each level: `from` is included, `to` is not.
export const LEVELS = [
  { name: 'קל', from: 0, to: 30 },
  { name: 'בינוני', from: 30, to: 70 },
  { name: 'קשה', from: 70, to: 100 },
];
// The level of question `i`; the summary page, after the last question, counts as the last level.
export const levelOf = (i) => Math.max(0, LEVELS.findLastIndex((l) => i >= l.from));

// Where question `i` of each older version is in the version after it. Levels only ever grew at their end.
const MOVES = {
  1: (i) => i + 10 * Math.floor(i / 20), // 20 per level became 30
  2: (i) => (i < 60 ? i : i + 10), // medium grew from 30 to 40
};
export const upgrade = (old, version) => {
  const move = (i) => { for (let v = version; MOVES[v]; v++) i = MOVES[v](i); return i; };
  const moved = (map = {}) => Object.fromEntries(Object.entries(map).map(([i, v]) => [move(Number(i)), v]));
  return { ...old, index: move(old.index ?? 0), answers: moved(old.answers), checked: moved(old.checked) };
};

export const topics = [
  { id: 'verbal', version: 3, title: 'הקשר מילולי', questions: verbal },
  { id: 'series', version: 3, title: 'סדרות', questions: series },
  { id: 'analogies', version: 3, title: 'אנלוגיות', questions: analogies },
  { id: 'logic', version: 3, title: 'היגיון', questions: logic },
  { id: 'math', version: 3, title: 'בעיות בחשבון', questions: math },
  { id: 'shapes', version: 3, title: 'צורות', questions: shapes },
];
