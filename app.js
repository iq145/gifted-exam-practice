import defaultPack from './questions.js';
import { isCorrect, isAnswered, isQuestion } from './score.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

// ?pack=name loads ./packs/name.json instead of the built-in questions.
const packName = new URLSearchParams(location.search).get('pack');
const pack = packName && /^[\w-]+$/.test(packName)
  ? await fetch(`packs/${packName}.json`).then((r) => r.json())
  : defaultPack;

const pages = pack.sections.flatMap((s, si) => s.pages.map((p) => ({ ...p, si })));
pages.push({ type: 'end', si: pack.sections.length - 1 });

const storeKey = `practice:${packName ?? 'default'}:v${pack.version ?? 1}`;
let state = { index: 0, answers: {}, flags: {}, size: 18 };
try { Object.assign(state, JSON.parse(localStorage.getItem(storeKey))); } catch { /* storage unavailable */ }
const save = () => { try { localStorage.setItem(storeKey, JSON.stringify(state)); } catch { /* ignore */ } };

function go(i) {
  state.index = Math.max(0, Math.min(pages.length - 1, i));
  save();
  render();
  $('page').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function answer(i, value) {
  state.answers[i] = value;
  save();
  renderNav();
}

function renderNav() {
  const current = pages[state.index];
  $('section').value = current.si;
  let n = 0;
  $('numbers').replaceChildren(...pages.flatMap((p, i) => {
    if (p.si !== current.si || p.type === 'end') return [];
    const question = isQuestion(p);
    const b = el('button', { type: 'button', textContent: question ? String(++n) : '▢' });
    b.setAttribute('aria-label', question ? `שאלה ${n}` : 'הסבר');
    if (i === state.index) b.setAttribute('aria-current', 'page');
    b.classList.toggle('done', isAnswered(p, state.answers[i]));
    b.classList.toggle('flagged', !!state.flags[i]);
    b.onclick = () => go(i);
    return [el('li', {}, b)];
  }));
  $('prev').disabled = state.index === 0;
  $('next').disabled = state.index === pages.length - 1;
  $('flag').setAttribute('aria-pressed', String(!!state.flags[state.index]));
}

function choices(p, i) {
  const list = el('ul', { className: p.visual ? 'choices visual' : 'choices' });
  p.choices.forEach((html, c) => {
    const input = el('input', { type: 'radio', name: 'choice', checked: state.answers[i] === c });
    input.onchange = () => answer(i, c);
    list.append(el('li', {}, el('label', {}, input, el('span', { innerHTML: html }))));
  });
  return list;
}

function textAnswer(p, i) {
  const input = el('input', { className: 'text-answer', value: state.answers[i] ?? '', autocomplete: 'off' });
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
      if (tile !== '') place(Number(tile), slot);
    };
  };
  const tileButton = (t) => {
    const b = el('button', { type: 'button', className: 'tile', draggable: true, innerHTML: p.tiles[t] });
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

function results() {
  const rows = pages.map((p, i) => ({ p, i })).filter(({ p }) => isQuestion(p));
  const graded = rows.filter(({ p }) => p.answer !== undefined);
  const right = graded.filter(({ p, i }) => isCorrect(p, state.answers[i])).length;
  const answered = rows.filter(({ p, i }) => isAnswered(p, state.answers[i])).length;
  const box = el('div', {}, el('h2', { textContent: 'סיימתם את התרגול' }),
    el('p', { textContent: `עניתם על ${answered} מתוך ${rows.length} שאלות.` }));
  if (!graded.length) return box;
  const score = el('p', { className: 'score', textContent: `${right} / ${graded.length}`, hidden: true });
  const review = el('div', { className: 'review', hidden: true });
  pack.sections.forEach((s, si) => {
    const mine = graded.filter(({ p }) => p.si === si);
    if (!mine.length) return;
    const list = el('ol');
    mine.forEach(({ p, i }) => {
      const ok = isCorrect(p, state.answers[i]);
      const link = el('button', { type: 'button', textContent: 'לשאלה' });
      link.onclick = () => go(i);
      list.append(el('li', { className: ok ? 'ok' : 'bad' },
        `${ok ? '✓ נכון' : '✗ לא נכון'}. ${p.explain ?? ''} `, link));
    });
    const count = mine.filter(({ p, i }) => isCorrect(p, state.answers[i])).length;
    review.append(el('h3', { textContent: `${s.title}: ${count} / ${mine.length}` }), list);
  });
  const check = el('button', { type: 'button', textContent: 'בדיקת התשובות' });
  check.onclick = () => { score.hidden = review.hidden = false; check.remove(); };
  box.append(check, score, review);
  return box;
}

function render() {
  const i = state.index;
  const p = pages[i];
  const main = $('page');
  main.className = p.opening ? 'opening' : '';
  if (p.type === 'end') {
    main.replaceChildren(results());
  } else {
    main.replaceChildren(el('div', { className: 'html-content', innerHTML: p.html }));
    if (p.type === 'choice') main.append(choices(p, i));
    if (p.type === 'text') main.append(textAnswer(p, i));
    if (p.type === 'drag') main.append(dragAnswer(p, i));
  }
  renderNav();
}

const applySize = () => document.documentElement.style.setProperty('--size', `${state.size}px`);
$('title').textContent = pack.title;
$('section').append(...pack.sections.map((s, si) => el('option', { value: si, textContent: s.title })));
$('section').onchange = (e) => go(pages.findIndex((p) => p.si === Number(e.target.value)));
$('prev').onclick = () => go(state.index - 1);
$('next').onclick = () => go(state.index + 1);
$('flag').onclick = () => { state.flags[state.index] = !state.flags[state.index]; save(); renderNav(); };
$('font').onclick = () => { state.size = state.size >= 22 ? 16 : state.size + 2; save(); applySize(); };
$('reset').onclick = () => {
  if (!confirm('למחוק את כל התשובות ולהתחיל מחדש?')) return;
  state = { index: 0, answers: {}, flags: {}, size: state.size };
  go(0);
};
applySize();
go(state.index);
