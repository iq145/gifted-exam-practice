import exam1 from './exams/exam1.js?v=4';
import exam2 from './exams/exam2.js?v=4';
import exam3 from './exams/exam3.js?v=4';
import exam4 from './exams/exam4.js?v=4';
import exam5 from './exams/exam5.js?v=4';
import exam6 from './exams/exam6.js?v=4';
import exam7 from './exams/exam7.js?v=4';
import exam8 from './exams/exam8.js?v=4';
import exam9 from './exams/exam9.js?v=4';
import { isCorrect, isAnswered, isQuestion, sectionSeconds } from './score.js?v=4';

// Progress is stored per origin, so keep everyone on https.
if (location.protocol === 'http:' && location.hostname.endsWith('iq145.men')) location.replace(location.href.replace('http:', 'https:'));

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const button = (textContent, onclick, className = '') => el('button', { type: 'button', textContent, onclick, className });
const store = {
  get: (key) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } },
  set: (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ } },
  remove: (key) => { try { localStorage.removeItem(key); } catch { /* storage unavailable */ } },
};

// ?pack=name replaces the built-in exams with ./packs/name.json.
const packName = new URLSearchParams(location.search).get('pack');
const exams = packName && /^[\w-]+$/.test(packName)
  ? [{ id: `pack-${packName}`, ...(await fetch(`packs/${packName}.json`).then((r) => r.json())) }]
  : [exam1, exam2, exam3, exam4, exam5, exam6, exam7, exam8, exam9];

const keyOf = (exam) => `practice:${exam.id}:v${exam.version ?? 1}`;
// `part` is the only open section until the exam is submitted; `partElapsed` is its clock.
const fresh = () => ({ index: 0, answers: {}, flags: {}, elapsed: 0, part: 0, partElapsed: 0, done: false });
const load = (exam) => ({ ...fresh(), ...store.get(keyOf(exam)) });
const flatten = (exam) => exam.sections.flatMap((s, si) => s.pages.map((p) => ({ ...p, si })));

let exam = null; // the open exam, or null on the home page
let pages = [];
let state = fresh();
let size = store.get('practice:size') ?? 18;
let lastTick = Date.now();

const save = () => exam && store.set(keyOf(exam), state);
const questions = () => pages.map((p, i) => ({ p, i })).filter(({ p }) => isQuestion(p));
const timeLeft = (e, s) => Math.max(0, sectionSeconds(e.sections[s.part]) - Math.floor(s.partElapsed));
const totalSeconds = (e) => e.sections.reduce((sum, s) => sum + sectionSeconds(s), 0);
const lastPart = () => state.part === exam.sections.length - 1;
const firstPage = (si) => pages.findIndex((p) => p.si === si);
const lastPage = (si) => pages.findLastIndex((p) => p.si === si);
const clock = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
const score = (list, answers) => {
  const graded = list.filter(({ p }) => p.answer !== undefined);
  return { right: graded.filter(({ p, i }) => isCorrect(p, answers[i])).length, total: graded.length };
};

function go(i) {
  // pages.length is the summary page: of the open section, or of the whole exam once submitted.
  const [min, max] = state.done ? [0, pages.length] : [firstPage(state.part), lastPage(state.part)];
  state.index = i >= pages.length ? pages.length : Math.max(min, Math.min(max, i));
  save();
  render();
  $('page').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function reset(target) {
  if (!confirm(`למחוק את כל התשובות ב${target.title} ולהתחיל מחדש?`)) return;
  store.remove(keyOf(target));
  route();
}

function finish() {
  state.done = true;
  go(pages.length);
}

// Locks the open section and starts the next one; after the last one the exam is submitted.
function nextPart() {
  if (lastPart()) return finish();
  state.part++;
  state.partElapsed = 0;
  lastTick = Date.now(); // time spent in a dialog doesn't count against the new section
  go(firstPage(state.part));
}

function answer(i, value) {
  if (state.done) return;
  state.answers[i] = value;
  save();
  renderNav();
}

function home() {
  const cards = exams.map((e) => {
    const s = load(e);
    const list = flatten(e).map((p, i) => ({ p, i })).filter(({ p }) => isQuestion(p));
    const answered = list.filter(({ p, i }) => isAnswered(p, s.answers[i])).length;
    const started = s.elapsed > 0 || answered > 0;
    const { right, total } = score(list, s.answers);
    let status = 'טרם התחלתם';
    if (s.done) status = total ? `הסתיים. ציון: ${right} / ${total}` : 'הסתיים';
    else if (started) status = `בתהליך: ${answered} / ${list.length}, חלק ${s.part + 1} מתוך ${e.sections.length}, נותרו בו ${clock(timeLeft(e, s))}`;
    const actions = el('div', { className: 'actions' },
      button(s.done ? 'צפייה בתשובות' : started ? 'המשך' : 'התחלה', () => { location.hash = `#/${e.id}`; }, 'primary'));
    if (started || s.done) actions.append(button('איפוס', () => reset(e)));
    return el('section', { className: 'card' }, el('h2', { textContent: e.title }),
      el('p', { textContent: `${list.length} שאלות, ${e.sections.length} חלקים, ${totalSeconds(e) / 60} דקות (דקה לשאלה)` }),
      el('p', { textContent: status }), actions);
  });
  const all = button('איפוס כל ההתקדמות', () => {
    if (!confirm('למחוק את ההתקדמות בכל המבחנים?')) return;
    exams.forEach((e) => store.remove(keyOf(e)));
    home();
  });
  $('page').replaceChildren(el('h2', { textContent: 'בחרו מבחן' }), el('div', { className: 'cards' }, ...cards), all);
}

function renderNav() {
  const i = state.index;
  const si = state.done ? pages[i]?.si ?? exam.sections.length - 1 : state.part;
  $('section').value = si;
  [...$('section').options].forEach((o, n) => { o.disabled = !state.done && n !== state.part; });
  let n = 0;
  $('numbers').replaceChildren(...pages.flatMap((p, j) => {
    if (p.si !== si) return [];
    const b = button(isQuestion(p) ? String(++n) : '▢', () => go(j));
    b.setAttribute('aria-label', isQuestion(p) ? `שאלה ${n}` : 'עמוד');
    if (j === i) b.setAttribute('aria-current', 'page');
    b.classList.toggle('done', isAnswered(p, state.answers[j]));
    b.classList.toggle('flagged', !!state.flags[j]);
    return [el('li', {}, b)];
  }));
  $('prev').disabled = i === (state.done ? 0 : firstPage(si));
  $('next').disabled = i === pages.length;
  $('summary').textContent = state.done ? 'תוצאות' : lastPart() ? 'סיום' : 'סיום החלק';
  $('flag').hidden = i === pages.length;
  $('flag').setAttribute('aria-pressed', String(!!state.flags[i]));
}

function choices(p, i) {
  const list = el('ul', { className: p.visual ? 'choices visual' : 'choices' });
  p.choices.forEach((html, c) => {
    const input = el('input', { type: 'radio', name: 'choice', checked: state.answers[i] === c, disabled: state.done });
    input.onchange = () => answer(i, c);
    const label = el('label', {}, input, el('span', { innerHTML: html }));
    if (state.done && p.answer !== undefined) {
      if (c === p.answer) label.className = 'right';
      else if (c === state.answers[i]) label.className = 'wrong';
    }
    list.append(el('li', {}, label));
  });
  return list;
}

function textAnswer(p, i) {
  const input = el('input', { className: 'text-answer', value: state.answers[i] ?? '', autocomplete: 'off', disabled: state.done, inputMode: 'numeric' });
  input.setAttribute('aria-label', 'התשובה שלך');
  input.oninput = () => answer(i, input.value);
  return el('p', {}, 'תשובה: ', input);
}

// Drag a tile to a slot, or click a tile and then a slot (works on touch and keyboard).
// The answer is an array: for each slot, the index of the tile in it, or null.
function dragAnswer(p, i) {
  const root = el('div', { className: 'drag' });
  let picked = null;
  const placed = () => state.answers[i] ?? p.slots.map(() => null);
  const place = (tile, slot) => {
    const next = placed().map((t) => (t === tile ? null : t));
    if (slot !== null) next[slot] = tile;
    picked = null;
    answer(i, next);
    draw();
  };
  const dropTarget = (node, slot) => {
    node.ondragover = (e) => e.preventDefault();
    node.ondrop = (e) => {
      e.preventDefault();
      const tile = e.dataTransfer.getData('text/plain');
      if (tile !== '' && !state.done) place(Number(tile), slot);
    };
  };
  const tileButton = (t) => {
    const b = el('button', { type: 'button', className: 'tile', draggable: !state.done, disabled: state.done, innerHTML: p.tiles[t] });
    b.setAttribute('aria-pressed', String(picked === t));
    b.ondragstart = (e) => e.dataTransfer.setData('text/plain', String(t));
    b.onclick = (e) => { e.stopPropagation(); picked = picked === t ? null : t; draw(); };
    return b;
  };
  function draw() {
    const now = placed();
    const pool = el('div', { className: 'pool' }, ...p.tiles.map((_, t) => t).filter((t) => !now.includes(t)).map(tileButton));
    dropTarget(pool, null);
    pool.onclick = () => picked !== null && place(picked, null);
    const slots = el('div', { className: 'slots' }, ...p.slots.map((label, s) => {
      const box = el('div', { className: 'slot', tabIndex: 0, role: 'button' });
      box.setAttribute('aria-label', `תיבה ${label}`);
      if (now[s] !== null) box.append(tileButton(now[s]));
      dropTarget(box, s);
      box.onclick = () => picked !== null && place(picked, s);
      box.onkeydown = (e) => { if (e.key === 'Enter' && e.target === box && picked !== null) place(picked, s); };
      return el('div', { className: 'slot-row' }, el('span', { textContent: label }), box);
    }));
    root.replaceChildren(pool, slots);
  }
  draw();
  return root;
}

function feedback(p, i) {
  if (p.answer === undefined) return el('div');
  const verdict = !isAnswered(p, state.answers[i]) ? 'לא עניתם.' : isCorrect(p, state.answers[i]) ? '✓ נכון.' : '✗ לא נכון.';
  const right = p.type === 'text' ? ` התשובה: ${p.answer}.` : p.type === 'drag' ? ` הסדר הנכון: ${p.answer.map((t, s) => `${p.slots[s]}: ${p.tiles[t]}`).join(', ')}.` : '';
  return el('p', { className: 'feedback' }, `${verdict}${right} ${p.explain ?? ''}`);
}

function summary() {
  const list = questions().filter(({ p }) => state.done || p.si === state.part);
  const missing = list.filter(({ p, i }) => !isAnswered(p, state.answers[i]));
  const number = (i) => list.filter((q) => q.p.si === pages[i].si).findIndex((q) => q.i === i) + 1;
  if (!state.done) {
    const jump = el('ul', { className: 'jump' }, ...exam.sections.flatMap((s, si) => {
      const open = list.filter(({ p, i }) => p.si === si && (!isAnswered(p, state.answers[i]) || state.flags[i]));
      return open.length ? [el('li', {}, `${s.title}: `, ...open.map(({ i }) => button(`${number(i)}${state.flags[i] ? ' ⚑' : ''}`, () => go(i))))] : [];
    }));
    return el('div', {}, el('h2', { textContent: lastPart() ? 'סיום המבחן' : `סיום החלק: ${exam.sections[state.part].title}` }),
      el('p', { textContent: missing.length ? `נותרו ${missing.length} שאלות ללא תשובה.` : 'עניתם על כל השאלות.' }), jump,
      button(lastPart() ? 'הגשת המבחן' : 'מעבר לחלק הבא', () => {
        if (confirm(lastPart() ? 'להגיש את המבחן? לאחר ההגשה לא ניתן לשנות תשובות.' : 'לעבור לחלק הבא? לא תוכלו לחזור לחלק הזה עד להגשת המבחן.')) nextPart();
      }, 'primary'));
  }
  const all = score(list, state.answers);
  const box = el('div', {}, el('h2', { textContent: 'תוצאות' }),
    el('p', { className: 'score', textContent: all.total ? `${all.right} / ${all.total}` : `${list.length - missing.length} / ${list.length} נענו` }),
    el('p', { textContent: `זמן: ${clock(Math.min(totalSeconds(exam), Math.floor(state.elapsed)))}` }));
  const table = el('table', { className: 'results' });
  exam.sections.forEach((s, si) => {
    const mine = list.filter(({ p }) => p.si === si);
    const r = score(mine, state.answers);
    const links = mine.map(({ p, i }) => button(String(number(i)), () => go(i),
      p.answer === undefined ? '' : isCorrect(p, state.answers[i]) ? 'ok' : 'bad'));
    table.append(el('tr', {}, el('th', { textContent: s.title }),
      el('td', { textContent: r.total ? `${r.right} / ${r.total}` : '' }), el('td', {}, ...links)));
  });
  box.append(table, el('p', { textContent: 'לחצו על מספר כדי לראות את השאלה וההסבר.' }), button('איפוס המבחן', () => reset(exam)));
  return box;
}

function render() {
  const i = state.index;
  const p = pages[i];
  const main = $('page');
  if (!p) {
    main.replaceChildren(summary());
  } else {
    main.replaceChildren(el('div', { className: 'html-content', innerHTML: p.html }));
    if (p.type === 'choice') main.append(choices(p, i));
    if (p.type === 'text') main.append(textAnswer(p, i));
    if (p.type === 'drag') main.append(dragAnswer(p, i));
    if (state.done && isQuestion(p)) main.append(feedback(p, i));
  }
  renderNav();
  renderTimer();
}

function renderTimer() {
  const left = exam ? timeLeft(exam, state) : 0;
  const running = exam && !state.done;
  // A section with no questions (instruction pages) has no time limit.
  $('timer').textContent = running && sectionSeconds(exam.sections[state.part]) ? clock(left) : '';
  $('timer').classList.toggle('low', left < 60);
}

// The clock runs only while an unfinished exam is open.
function tick() {
  const now = Date.now();
  if (exam && !state.done) {
    const seconds = (now - lastTick) / 1000;
    state.elapsed += seconds;
    state.partElapsed += seconds;
    lastTick = now;
    save();
    renderTimer();
    if (sectionSeconds(exam.sections[state.part]) && timeLeft(exam, state) === 0) {
      const last = lastPart();
      nextPart();
      alert(last ? 'הזמן הסתיים. המבחן הוגש.' : 'הזמן לחלק הזה הסתיים. עוברים לחלק הבא.');
      lastTick = Date.now();
    }
  }
  lastTick = Math.max(lastTick, now);
}

function route() {
  exam = exams.find((e) => location.hash === `#/${e.id}`) ?? null;
  lastTick = Date.now();
  document.querySelectorAll('.exam-only').forEach((n) => { n.hidden = !exam; });
  $('title').textContent = exam ? exam.title : 'תרגול למבחן מחוננים';
  if (!exam) {
    $('timer').textContent = '';
    home();
    return;
  }
  pages = flatten(exam);
  state = load(exam);
  $('section').replaceChildren(...exam.sections.map((s, si) => el('option', { value: si, textContent: s.title })));
  // Reopens on the open section (also covers progress saved before sections were timed).
  if (!state.done && state.index < pages.length && pages[state.index].si !== state.part) state.index = firstPage(state.part);
  render();
}

const applySize = () => document.documentElement.style.setProperty('--size', `${size}px`);
$('section').onchange = (e) => go(pages.findIndex((p) => p.si === Number(e.target.value)));
$('prev').onclick = () => go(state.index - 1);
$('next').onclick = () => go(!state.done && state.index === lastPage(state.part) ? pages.length : state.index + 1);
$('summary').onclick = () => go(pages.length);
$('flag').onclick = () => { state.flags[state.index] = !state.flags[state.index]; save(); renderNav(); };
$('font').onclick = () => { size = size >= 22 ? 16 : size + 2; store.set('practice:size', size); applySize(); };
$('reset').onclick = () => reset(exam);
window.onhashchange = () => { tick(); route(); };
window.onpagehide = tick;
setInterval(tick, 1000);
applySize();
route();
