// Question builders. Authors give the correct option first; its position is assigned here.
// `verify` is an independent check of the answer, run by the tests.
const p = (t) => `<p>${t}</p>`;
const hash = (s) => [...s].reduce((h, ch) => (Math.imul(h ^ ch.codePointAt(0), 16777619) >>> 0), 2166136261);

function choice(html, correct, wrongs, explain, extra = {}) {
  const all = [correct, ...wrongs].map(String);
  const choices = all.slice(1);
  choices.splice(hash(html + all[0]) % all.length, 0, all[0]);
  return { type: 'choice', html, choices, answer: choices.indexOf(all[0]), explain, ...extra };
}

// Verbal
export const complete = (sentence, correct, wrongs, explain) =>
  choice(p('בחרו את האפשרות שמשלימה את המשפט בצורה ההגיונית ביותר:') + p(`<strong>${sentence}</strong>`), correct, wrongs, explain);
export const nonsense = (word, sentence, correct, wrongs, explain) =>
  choice(p(`במשפט הבא המילה <strong>"${word}"</strong> מחליפה מילה אמיתית:`) + p(sentence) +
    p(`באיזה מהמשפטים המשמעות של "${word}" זהה למשמעותה במשפט הנתון?`), correct, wrongs, explain);
export const nextSentence = (story, correct, wrongs, explain) =>
  choice(p('איזה משפט מתאים להיות המשפט הבא בסיפור?') + p(`<strong>${story}</strong>`), correct, wrongs, explain);

export const analogy = (pair, correct, wrongs, explain) =>
  choice(p('בחרו את הזוג שהיחס בין מילותיו דומה ביותר ליחס שבזוג:') + p(`<strong>${pair}</strong>`), correct, wrongs, explain);

// Series. `rule(i, previous)` returns term i; it must reproduce every shown term and the answer.
const reproduces = (terms, answer, rule) => () => {
  const all = [...terms, answer];
  return all.every((t, i) => rule(i, all.slice(0, i)) === t);
};
export const series = (terms, correct, wrongs, explain, rule) =>
  choice(p('מהו האיבר הבא בסדרה?') + `<p class="sequence">${terms.join(', ')}, __</p>`, correct, wrongs, explain,
    { verify: reproduces(terms, correct, rule) });
export const box = (pairs, input, correct, wrongs, explain, f) =>
  choice(p('תיבת הקסם הופכת כל מספר שנכנס אליה למספר אחר, תמיד לפי אותה חוקיות:') +
    `<table class="grid"><tr><th>נכנס</th>${pairs.map(([a]) => `<td>${a}</td>`).join('')}<td>${input}</td></tr>` +
    `<tr><th>יוצא</th>${pairs.map(([, b]) => `<td>${b}</td>`).join('')}<td>?</td></tr></table>` + p(`איזה מספר ייצא כשיוכנס ${input}?`),
    correct, wrongs, explain, { verify: () => pairs.every(([a, b]) => f(a) === b) && f(input) === correct });
// The last cell of the last row is missing. `f` computes the last number of a row from the others.
export const table = (rows, correct, wrongs, explain, f) =>
  choice(p('בכל שורה בטבלה אותה חוקיות. מהו המספר החסר?') +
    `<table class="grid">${rows.map((r, i) => `<tr>${r.map((v) => `<td>${v}</td>`).join('')}${i === rows.length - 1 ? '<td>?</td>' : ''}</tr>`).join('')}</table>`,
    correct, wrongs, explain,
    { verify: () => rows.every((r, i) => (i === rows.length - 1 ? f(r) === correct : f(r.slice(0, -1)) === r.at(-1))) });

// Math. `solve()` computes the answer from the data of the question.
export const math = (text, correct, wrongs, explain, solve, unit = '') => {
  const q = choice(p(text), correct, wrongs, explain, { verify: () => solve() === correct });
  if (unit) q.choices = q.choices.map((c) => `${c} ${unit}`);
  return q;
};
export const open = (text, answer, explain, solve) =>
  ({ type: 'text', html: p(text) + p('הקלידו את התשובה (מספר בלבד).'), answer: String(answer), explain, verify: () => solve() === answer });
// All integers in [from, to] that satisfy `ok`; returns the single one, or NaN if not unique.
export const only = (from, to, ok) => {
  const found = [];
  for (let n = from; n <= to; n++) if (ok(n)) found.push(n);
  return found.length === 1 ? found[0] : NaN;
};

// Logic. A model lists the possible worlds, the premises, and one predicate per option
// (same order as [correct, ...wrongs]). The correct option must hold in every world
// that satisfies the premises, and every wrong option must fail in at least one.
const forced = ({ worlds, given, options }) => () => {
  const valid = worlds.filter(given);
  return valid.length > 0 && options.every((o, i) => valid.every(o) === (i === 0));
};
export const logic = (text, correct, wrongs, explain, model) =>
  choice(p(text), correct, wrongs, explain, { verify: forced(model) });
export const perms = (items) =>
  items.length < 2 ? [items] : items.flatMap((x, i) => perms([...items.slice(0, i), ...items.slice(i + 1)]).map((r) => [x, ...r]));
export const bools = (n) => Array.from({ length: 2 ** n }, (_, m) => Array.from({ length: n }, (_, i) => !!(m & (1 << i))));

// Drag: `order` is the correct content of the slots; `given(order)` must accept it and nothing else.
export const drag = (text, slots, order, explain, given) => {
  const tiles = [...order].sort((a, b) => hash(text + a) - hash(text + b));
  if (tiles.every((t, i) => t === order[i])) tiles.reverse();
  return {
    type: 'drag', html: p(text) + p('גררו כל פריט למקומו (או לחצו על פריט ואז על תיבה).'),
    tiles, slots, answer: order.map((t) => tiles.indexOf(t)), explain,
    verify: () => { const ok = perms(order).filter(given); return ok.length === 1 && ok[0].join() === order.join(); },
  };
};

// Shapes
const COLORS = { t: '#007f80', o: '#d35400', v: '#6c3483', k: '#222' };
const SPOTS = { 1: [[40, 40]], 2: [[23, 40], [57, 40]], 3: [[40, 22], [22, 57], [58, 57]], 4: [[23, 23], [57, 23], [23, 57], [57, 57]], 5: [[20, 20], [60, 20], [40, 40], [20, 60], [60, 60]] };
function glyph(kind, x, y, r, attrs, line) {
  if (kind === 'circle') return `<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
  if (kind === 'square') return `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" ${attrs}/>`;
  if (kind === 'triangle') return `<path d="M${x} ${y - r}L${x + r} ${y + r}H${x - r}Z" ${attrs}/>`;
  if (kind === 'diamond') return `<path d="M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z" ${attrs}/>`;
  if (kind === 'flag') return `<path d="M${x - r / 2} ${y + r}V${y - r}L${x + r} ${y - r / 2}L${x - r / 2} ${y}" ${line}/>`;
  return `<path d="M${x} ${y + r}V${y - r}M${x - r / 2} ${y - r / 2}L${x} ${y - r}L${x + r / 2} ${y - r / 2}" ${line}/>`;
}
// s: shape, n: count, f: filled, c: colour, a: rotation, inner: shape inside, dot: corner 0-3 (clockwise from top left)
export function draw({ s, n = 1, f = false, c = 't', a = 0, inner, dot, size }) {
  const col = COLORS[c];
  const r = size ?? (n === 1 ? 26 : n === 5 ? 9 : 12);
  const line = `fill="none" stroke="${col}" stroke-width="3"`;
  const attrs = `fill="${f ? col : 'none'}" stroke="${col}" stroke-width="3"`;
  let body = s ? SPOTS[n].map(([x, y]) => glyph(s, x, y, r, attrs, line)).join('') : '';
  if (a) body = `<g transform="rotate(${a} 40 40)">${body}</g>`;
  if (inner) body += glyph(inner, 40, inner === 'triangle' || s === 'triangle' ? 48 : 40, 9, `fill="${col}" stroke="${col}"`, line);
  if (dot !== undefined) body += `<circle cx="${[8, 72, 72, 8][dot]}" cy="${[8, 8, 72, 72][dot]}" r="5" fill="#222"/>`;
  return `<svg width="80" height="80" viewBox="0 0 80 80" role="img">${body}</svg>`;
}
const NAMES = ['א', 'ב', 'ג', 'ד'];
function shapeChoice(stem, answerSpec, wrongSpecs, explain) {
  const pictures = [answerSpec, ...wrongSpecs].map(draw);
  const q = choice(stem, pictures[0], pictures.slice(1), explain, { visual: true, verify: () => new Set(pictures).size === pictures.length });
  q.choices = q.choices.map((c, i) => `${c}<span>${NAMES[i]}</span>`);
  return q;
}
// `cell(row, col)` is the rule of a 3x3 matrix, read left to right; (2,2) is the answer.
export const matrix = (cell, wrongs, explain) => {
  const cells = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => draw(cell(r, c)))).slice(0, 8);
  return shapeChoice(p('בחרו את הצורה החסרה (כל שורה נקראת משמאל לימין):') +
    `<div class="matrix">${cells.map((x) => `<div>${x}</div>`).join('')}<div>?</div></div>`, cell(2, 2), wrongs, explain);
};
// A row of four pictures, left to right; the fifth is the answer.
export const sequence = (cell, wrongs, explain) =>
  shapeChoice(p('מה הצורה הבאה בסדרה (משמאל לימין)?') +
    `<div class="row">${[0, 1, 2, 3].map((i) => `<div>${draw(cell(i))}</div>`).join('')}<div>?</div></div>`, cell(4), wrongs, explain);
