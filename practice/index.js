// Untimed practice, one set per exam topic. Each list is ordered easy to hard in three equal levels.
// Raise a topic's `version` when you reorder or remove questions, so saved answers don't land on the wrong one.
import verbal from './verbal.js?v=5';
import series from './series.js?v=5';
import analogies from './analogies.js?v=5';
import logic from './logic.js?v=5';
import math from './math.js?v=5';
import shapes from './shapes.js?v=5';

export const LEVELS = ['קל', 'בינוני', 'קשה'];
export const LEVEL_SIZE = 20;

export const topics = [
  { id: 'verbal', title: 'הקשר מילולי', questions: verbal },
  { id: 'series', title: 'סדרות', questions: series },
  { id: 'analogies', title: 'אנלוגיות', questions: analogies },
  { id: 'logic', title: 'היגיון', questions: logic },
  { id: 'math', title: 'בעיות בחשבון', questions: math },
  { id: 'shapes', title: 'צורות', questions: shapes },
];
