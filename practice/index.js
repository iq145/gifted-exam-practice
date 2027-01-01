// Untimed practice, one set per exam topic. Each list is ordered easy to hard in three equal levels.
// Raise a topic's `version` when you reorder or remove questions, so saved answers don't land on the wrong one.
import verbal from './verbal.js?v=6';
import series from './series.js?v=6';
import analogies from './analogies.js?v=6';
import logic from './logic.js?v=6';
import math from './math.js?v=6';
import shapes from './shapes.js?v=6';

export const LEVELS = ['קל', 'בינוני', 'קשה'];
export const LEVEL_SIZE = 30;

// Version 1 had 20 questions per level. Each level grew at its end, so a saved answer moves by 10 per level before it.
export const upgrade = (old) => {
  const move = (i) => i + 10 * Math.floor(i / 20);
  const moved = (map = {}) => Object.fromEntries(Object.entries(map).map(([i, v]) => [move(Number(i)), v]));
  return { ...old, index: move(old.index ?? 0), answers: moved(old.answers), checked: moved(old.checked) };
};

export const topics = [
  { id: 'verbal', version: 2, title: 'הקשר מילולי', questions: verbal },
  { id: 'series', version: 2, title: 'סדרות', questions: series },
  { id: 'analogies', version: 2, title: 'אנלוגיות', questions: analogies },
  { id: 'logic', version: 2, title: 'היגיון', questions: logic },
  { id: 'math', version: 2, title: 'בעיות בחשבון', questions: math },
  { id: 'shapes', version: 2, title: 'צורות', questions: shapes },
];
