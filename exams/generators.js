// Series, logic, math and shape questions, generated from a fixed seed per exam so every
// visitor sees the same questions. Each answer is computed, and `verify` re-checks it.
import { choice, box, math, open, only, logic, drag, series, perms, before, nextTo } from './lib.js?v=5';

function rng(seed) {
  let s = seed;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (a, b) => a + Math.floor(next() * (b - a + 1));
  const pick = (list) => list[int(0, list.length - 1)];
  const shuffle = (list) => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) { const j = int(0, i); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  };
  return { int, pick, shuffle };
}
const three = (answer, ...candidates) =>
  [...new Set([...candidates, answer + 1, answer - 1, answer + 3, answer - 3, answer + 5])].filter((v) => v !== answer).slice(0, 3);
const p = (t) => `<p>${t}</p>`;
const num = (v) => `<span dir="ltr">${v}</span>`;

// ---------- Series ----------
const sq = (terms, answer, explain, rule, ...traps) =>
  series(terms, answer, three(answer, ...traps, answer + (answer - terms.at(-1)), -answer || 2), explain, rule);
const make = (rule, count) => {
  const all = [];
  for (let i = 0; i <= count; i++) all.push(rule(i, all.slice()));
  return [all.slice(0, count), all[count]];
};
const fromRule = (rule, count, explain, ...traps) => {
  const [terms, answer] = make(rule, count);
  return sq(terms, answer, explain, rule, ...traps);
};
const circle = (x, y, v) => `<circle cx="${x}" cy="${y}" r="24" fill="#fff" stroke="#333" stroke-width="2"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" direction="ltr">${v}</text>`;
const arrow = (x1, y1, x2, y2) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const f = (v) => Math.round(v * 10) / 10;
  const [ex, ey] = [x2 - 26 * Math.cos(a), y2 - 26 * Math.sin(a)];
  const head = [-0.45, 0.45].map((d) => `L${f(ex - 9 * Math.cos(a + d))} ${f(ey - 9 * Math.sin(a + d))}M${f(ex)} ${f(ey)}`).join('');
  return `<path d="M${f(x1 + 26 * Math.cos(a))} ${f(y1 + 26 * Math.sin(a))}L${f(ex)} ${f(ey)}${head}" stroke="#333" stroke-width="2" fill="none"/>`;
};
// Each circle in the bottom row is made from the circle before it and the circle diagonally above.
function rings(r) {
  const [f, words] = r.pick([
    [(prev, top) => top - prev, 'העליון פחות הקודם בשורה התחתונה'],
    [(prev, top) => (prev + top) / 2, 'הממוצע של העליון ושל הקודם'],
    [(prev, top) => 2 * prev - top, 'כפליים מהקודם פחות העליון'],
  ]);
  const bottom = [r.int(8, 30) * 2];
  const top = [];
  for (let i = 0; i < 4; i++) {
    top.push(bottom[i] + r.int(2, 12) * 2);
    bottom.push(f(bottom[i], top[i]));
  }
  const hidden = r.int(2, 3);
  const answer = bottom[hidden];
  const svg = `<svg class="rings" viewBox="0 0 480 170" width="480" role="img" direction="ltr">${top.map((v, i) => circle(75 + i * 90, 35, v) + arrow(75 + i * 90, 35, 125 + i * 90, 130)).join('')}${bottom.map((v, i) => circle(35 + i * 90, 130, i === hidden ? '?' : v) + (i < 4 ? arrow(35 + i * 90, 130, 125 + i * 90, 130) : '')).join('')}</svg>`;
  return choice(p('לפניכם סדרת טבעות, שבה כל החיצים פועלים לפי אותה חוקיות. מהו המספר החסר?') + svg, answer, three(answer, answer + 2, answer - 2, top[hidden - 1] - answer),
    `כל עיגול תחתון הוא ${words}.`, { verify: () => bottom.slice(1).every((v, i) => v === f(bottom[i], top[i])) });
}
function negGrid(r) {
  const [d1, d2] = [r.int(3, 9) * r.pick([-1, 1]), r.int(3, 9) * r.pick([-1, 1])];
  const rows = [r.int(5, 14), r.int(-4, 3), r.int(-16, -7)].map((a) => [a, a + d1, a + d1 + d2]);
  const answer = rows[2][2];
  return choice(p('בכל שורה אותה חוקיות. מהו המספר החסר?') +
    `<table class="grid">${rows.map((row, i) => `<tr>${row.map((v, j) => `<td>${i === 2 && j === 2 ? '?' : v}</td>`).join('')}</tr>`).join('')}</table>`,
  answer, three(answer, -answer, rows[2][1] - d2, rows[2][0] + d2), `בכל שורה: ${num(d1 > 0 ? `+${d1}` : d1)} ואז ${num(d2 > 0 ? `+${d2}` : d2)}.`,
  { verify: () => rows.every(([a, b, c]) => b - a === d1 && c - b === d2) && rows[2][2] === answer });
}
function ratioTable(r) {
  const q = r.pick([-3, -2, 3]);
  const [a, b] = [r.int(2, 6) * -1, r.int(2, 5)];
  const rows = [a, b].map((x) => [x, x * q, x * q * q, x * q ** 3]);
  const answer = rows[1][3];
  return choice(p('שתי השורות מתקדמות לפי אותה חוקיות. מהו המספר החסר?') +
    `<table class="grid"><tr>${rows[0].map((v) => `<td>${v}</td>`).join('')}</tr><tr>${rows[1].slice(0, 3).map((v) => `<td>${v}</td>`).join('')}<td>?</td></tr></table>`,
  answer, three(answer, -answer, rows[1][2] + q, rows[1][2] * -q), `כל מספר הוא הקודם לו כפול ${num(q)}.`,
  { verify: () => rows.every((row) => row.every((v, i) => !i || v === row[i - 1] * q)) });
}
const boxes = [
  (r) => { const [k, b] = [r.int(3, 6), r.int(2, 7)]; return [(x) => k * x - b, `כפול ${k} פחות ${b}`]; },
  (r) => { const b = r.int(1, 5); return [(x) => x * (x + b), `המספר כפול עצמו ועוד ${b}`]; },
  (r) => { const k = r.int(2, 4); return [(x) => x * x - k * x, `המספר בריבוע פחות פי ${k} מהמספר`]; },
];

const seriesKinds = [
  (r) => { const [a, up, down] = [r.int(5, 20), r.int(6, 11), r.int(2, 5)]; return fromRule((i, x) => (i ? x[i - 1] + (i % 2 ? up : -down) : a), r.int(6, 7), `לסירוגין מוסיפים ${up} ומחסרים ${down}.`); },
  (r) => { const [a, b, u, d] = [r.int(20, 40), r.int(-9, -2), r.int(4, 7), r.int(3, 8)]; return fromRule((i) => (i % 2 ? b + u * ((i - 1) / 2) : a - d * (i / 2)), r.int(7, 8), `שתי סדרות משולבות: מחסרים ${d}, ומוסיפים ${u}.`); },
  (r) => { const [a, d, k] = [r.int(30, 60), r.int(2, 5), r.int(2, 5)]; return fromRule((i) => a - d * i - (k * i * (i - 1)) / 2, 6, `ההפרשים בירידה גדלים ב־${k}.`); },
  (r) => rings(r),
  (r) => negGrid(r),
  (r) => { const [k, c] = [r.int(2, 3), r.int(2, 7)]; const a = r.int(c + 1, c + 4); return fromRule((i, x) => (i ? k * x[i - 1] - c : a), 5, `כפול ${k} פחות ${c}.`); },
  (r) => ratioTable(r),
  (r) => { const [f, words] = r.pick(boxes)(r); const xs = r.shuffle([3, 4, 5, 6, 7, 8]).slice(0, 3).sort((a, b) => a - b); const input = r.int(10, 12);
    return box(xs.map((x) => [x, f(x)]), input, f(input), three(f(input), f(input - 1), f(input) + 2 * input, f(input + 1)), `${words}.`, f); },
  (r) => { const [a, k] = [r.int(2, 9), r.pick([-2, -3])]; return fromRule((i) => a * k ** i, 5, `כופלים ב־${num(k)}.`, -a * k ** 5); },
  (r) => { const [a, b, c] = [r.int(1, 5), r.int(6, 11), r.int(1, 4)]; return fromRule((i, x) => (i === 0 ? a : i === 1 ? b : x[i - 1] + x[i - 2] - c), 6, `כל איבר הוא סכום שני קודמיו פחות ${c}.`); },
  (r) => { const [a, d] = [r.int(2, 9), r.int(1, 4)]; return fromRule((i, x) => (i ? x[i - 1] + d * 2 ** (i - 1) : a), 6, `ההפרשים מוכפלים פי 2 בכל צעד, והראשון ${d}.`); },
  (r) => { const [a, c] = [r.int(4, 9), r.int(2, 6)]; return fromRule((i, x) => (i ? (i % 2 ? x[i - 1] * 3 : x[i - 1] - c * i) : a), 6, `לסירוגין כופלים ב־3, ומחסרים ${c} כפול מקום האיבר.`); },
  (r) => { const a = r.int(2, 20); const s = r.int(2, 4); return fromRule((i, x) => (i ? x[i - 1] + (i + s - 1) ** 2 : a), 5, `מוסיפים ריבועים עוקבים, החל מ־${s} בריבוע.`); },
  (r) => { const [a, b, c] = [r.int(2, 6), r.int(30, 50), r.int(3, 6)]; return fromRule((i) => [a * 2 ** (i / 3), b - c * ((i - 1) / 3), ((i - 2) / 3) ** 2 + 1][i % 3], 9, `שלוש סדרות משולבות: כופלים ב־2, מחסרים ${c}, ומספרי ריבוע ועוד 1.`); },
];

// ---------- Math ----------
const PIPES = [];
for (let x = 6; x <= 30; x++) for (let y = 4; y <= 30; y++) for (let s = 2; s < x / 2; s++) if (x !== y && (y * (x - s)) % (x + y) === 0) PIPES.push([x, y, s]);
function digit(r) {
  for (;;) {
    const [a, k] = [r.int(1, 9), r.int(3, 9)];
    const d = r.int(1, 9);
    const product = (10 * d + a) * k;
    const s = String(product);
    if (s.length !== 3 || s[1] !== String(d) || s[0] === String(d)) continue;
    const ok = (x) => { const t = String((10 * x + a) * k); return t.length === 3 && t[0] === s[0] && t[2] === s[2] && t[1] === String(x); };
    if (Number.isNaN(only(1, 9, ok))) continue;
    return math(`בתרגיל ${num(`■${a} × ${k} = ${s[0]}■${s[2]}`)}, הריבוע מייצג אותה ספרה בשני המקומות. איזו ספרה זו?`, d, three(d, (d % 9) + 1, ((d + 3) % 9) + 1), `${10 * d + a}×${k}=${product}.`, () => only(1, 9, ok));
  }
}
const mathKinds = [
  (r) => { const [v2, h] = [r.int(6, 14) * 5, r.int(1, 3)]; const lead = v2 * h; const hours = r.pick([2, 3, 4, 5, 6].filter((x) => lead % x === 0)); const fast = v2 + lead / hours;
    return math(`משאית יצאה במהירות קבועה של ${v2} קמ"ש. ${['כעבור שעה', 'כעבור שעתיים', 'כעבור 3 שעות'][h - 1]} יצאה אחריה מאותה נקודה מכונית במהירות ${fast} קמ"ש. כעבור כמה שעות מיציאתה תשיג המכונית את המשאית?`, hours, three(hours, hours + h, hours * 2), `הפער ${lead} ק"מ, ונסגר בקצב ${lead / hours} קמ"ש.`, () => lead / (fast - v2), 'שעות'); },
  (r) => { const [up, down] = [r.int(4, 7), r.int(2, 3)]; const days = r.int(8, 15); const height = (up - down) * (days - 1) + up;
    return open(`חילזון מטפס על קיר שגובהו ${height} מטרים. בכל יום הוא עולה ${up} מטרים, ובכל לילה מחליק ${down} מטרים. ביום ה־כמה יגיע לראש הקיר?`, days, `בסוף היום האחרון אין החלקה: ${days - 1} ימים של ${up - down} מטרים ועוד ${up}.`,
      () => { let h = 0; let d = 0; for (;;) { d++; h += up; if (h >= height) return d; h -= down; } }); },
  (r) => digit(r),
  (r) => { const price = r.int(2, 9) * 100; const [u, d] = r.pick([[20, 25], [25, 20], [50, 40], [20, 10], [60, 25]]); const final = (price * (100 + u) * (100 - d)) / 10000;
    return math(`מחיר מעיל עלה ב־${u}% ואחר כך ירד ב־${d}%, ועתה הוא ${final} שקלים. מה היה מחירו לפני שני השינויים?`, price, three(price, Math.round((final * (100 + d - u)) / 100), price + 25, price - 25), `המחיר הסופי הוא ${((100 + u) * (100 - d)) / 10000} מהמקורי.`, () => Math.round(final / (((100 + u) * (100 - d)) / 10000)), '₪'); },
  (r) => { const n = r.int(5, 9); const avg = r.int(70, 82); const newAvg = avg + 2; const score = newAvg + n;
    return open(`ממוצע הציונים של ${n} תלמידים הוא ${avg}. הצטרפו שני תלמידים שקיבלו ציון זהה, והממוצע עלה ל־${newAvg}. מה הציון של כל אחד מהם?`, score, `סכום שני הציונים הוא ${newAvg}×${n + 2} פחות ${avg}×${n}.`,
      () => (newAvg * (n + 2) - avg * n) / 2); },
  (r) => { const [x, b] = [r.int(3, 9), r.int(2, 6)]; const f = (a, c) => a * c - a - c; const y = f(x, b);
    return math(`הפעולה ◆ מוגדרת כך: ${num('a ◆ b = a×b − a − b')}. אם ${num(`x ◆ ${b + 1} = ${f(x, b + 1)}`)}, כמה הם ${num(`x ◆ (x ◆ 3)`)}?`, f(x, f(x, 3)), three(f(x, f(x, 3)), f(f(x, x), 3), y, f(x, 3)), `x=${x}, ואז x◆3=${f(x, 3)}.`, () => f(only(-50, 50, (v) => f(v, b + 1) === f(x, b + 1)), f(x, 3))); },
  (r) => { const [eps, len, gap] = [r.int(3, 6), r.pick([24, 35, 42]), r.pick([4, 5, 6])]; const end = r.int(16, 20) * 60 + r.pick([0, 10, 15, 30]); const total = eps * len + (eps - 1) * gap; const start = end - total;
    const clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
    return choice(p(`דנה צפתה ברצף ב־${eps} פרקים של ${len} דקות כל אחד, עם הפסקה של ${gap} דקות בין פרק לפרק. היא סיימה בשעה ${clock(end)}. מתי התחילה?`), clock(start), [clock(start - gap), clock(start + gap), clock(end - eps * len)], `בסך הכול ${total} דקות (יש ${eps - 1} הפסקות).`, { verify: () => start + eps * len + (eps - 1) * gap === end }); },
  (r) => { const [t, gap, n] = [r.int(2, 4), r.int(25, 35), r.int(5, 8)]; const height = (n + 1) * t + n * gap + r.int(0, gap - 1);
    return math(`בונים כוננית בגובה ${height} ס"מ. עובי כל מדף ${t} ס"מ, והרווח בין מדף למדף חייב להיות לפחות ${gap} ס"מ. המדף התחתון מונח על הרצפה. כמה מדפים לכל היותר אפשר להתקין?`, Math.floor((height - t) / (t + gap)) + 1, three(Math.floor((height - t) / (t + gap)) + 1, Math.floor(height / gap), Math.floor(height / (t + gap)) - 1), 'המדף הראשון תופס את עוביו, וכל מדף נוסף תופס רווח ועוד עובי.',
      () => { let count = 0; let used = t; while (used <= height) { count++; used += gap + t; } return count; }, 'מדפים'); },
  (r) => { const [x, y, s] = r.pick(PIPES); const answer = s + (y * (x - s)) / (x + y);
    return math(`צינור אחד ממלא בריכה ב־${x} שעות, וצינור שני ב־${y} שעות. הראשון פעל לבדו ${s} שעות, ואז הצטרף אליו השני. תוך כמה שעות בסך הכול התמלאה הבריכה?`, answer, three(answer, answer - s, s + (x * y) / (x + y) | 0, answer + 2), 'מחשבים איזה חלק נותר, ומחלקים בקצב המשותף.', () => Math.round((s + (1 - s / x) / (1 / x + 1 / y)) * 1000) / 1000, 'שעות'); },
  (r) => { const [m1, m2, m3] = r.pick([[4, 5, 6], [3, 4, 5], [5, 6, 8], [6, 7, 9], [4, 7, 9]]); const rem = r.int(1, 2); const f = (n) => n > m3 && [m1, m2, m3].every((m) => n % m === rem);
    let n = m3 + 1; while (!f(n)) n++;
    return open(`מהו המספר הקטן ביותר, הגדול מ־${m3}, שבחלוקה ב־${m1}, ב־${m2} וב־${m3} משאיר בכל פעם שארית ${rem}?`, n, 'כפולה משותפת קטנה ביותר ועוד השארית.', () => { let v = m3 + 1; while (!f(v)) v++; return v; }); },
  (r) => { const [x, y, z] = r.shuffle([2, 3, 4, 5, 7]).slice(0, 3); const unit = r.int(3, 9) * 2; const total = (x + y + z) * unit;
    const max = Math.max(x, y, z); const min = Math.min(x, y, z); const move = ((max - min) * unit) / 2;
    return math(`חילקו ${total} מדבקות בין שלושה ילדים ביחס ${x}:${y}:${z}. כמה מדבקות צריך להעביר מבעל החלק הגדול לבעל החלק הקטן כדי שיהיה להם אותו מספר?`, move, three(move, 2 * move, unit, move + unit), `כל חלק הוא ${unit} מדבקות, ומעבירים חצי מההפרש.`, () => only(1, total, (t) => max * unit - t === min * unit + t)); },
  (r) => { const c = r.pick([['המכפלה a×b זוגית', (a, b) => (a * b) % 2 === 0], ['הסכום a+b אי־זוגי', (a, b) => (a + b) % 2 === 1], ['ההפרש b²−a² שווה ל־a+b', (a, b) => b * b - a * a === a + b]]);
    const wrongs = r.shuffle([['הסכום a+b מתחלק ב־3', (a, b) => (a + b) % 3 === 0], ['המספר a זוגי', (a) => a % 2 === 0], ['המכפלה a×b מתחלקת ב־4', (a, b) => (a * b) % 4 === 0], ['המספר b ראשוני', (a, b) => b > 1 && [...Array(b - 2).keys()].every((i) => b % (i + 2))], ['הסכום a+b גדול מ־a×b', (a, b) => a + b > a * b]]).slice(0, 3);
    return choice(p(`a ו־b הם מספרים טבעיים עוקבים, a הקטן מביניהם. איזו טענה נכונה <strong>תמיד</strong>?`), c[0], wrongs.map((w) => w[0]), 'בדקו על כמה זוגות: רק טענה אחת מתקיימת בכולם.',
      { verify: () => { const holds = (f) => [...Array(40).keys()].every((i) => f(i + 1, i + 2)); return holds(c[1]) && wrongs.every((w) => !holds(w[1])); } }); },
  (r) => { const [len, w] = [r.int(9, 16), r.int(5, 8)]; const path = r.int(1, 2); const area = (len + 2 * path) * (w + 2 * path) - len * w;
    return open(`סביב גינה מלבנית שאורכה ${len} מטרים ורוחבה ${w} מטרים סוללים שביל ברוחב ${path === 1 ? 'מטר אחד' : '2 מטרים'} מכל צד. מה שטח השביל במ"ר?`, area, 'שטח המלבן הגדול פחות שטח הגינה.', () => 2 * path * (len + w) + 4 * path * path); },
  (r) => { const n = r.int(3, 6); const extra = r.int(3, 9); const total = (n - 1) * n * extra; const share = total / n;
    return math(`קבוצת חברים קנתה מתנה ב־${total} שקלים וחילקה את המחיר שווה בשווה ביניהם. כשחבר אחד פרש, כל אחד מהנותרים שילם ${extra} שקלים יותר. כמה חברים היו בתחילה?`, n, three(n, n - 1, n + 2), `${share} כפול ${n} שווה ${total / (n - 1)} כפול ${n - 1}.`, () => only(2, 50, (k) => total / (k - 1) - total / k === extra), 'חברים'); },
];

// ---------- Logic ----------
// Unisex names, so the masculine verb forms in the puzzles read correctly.
const NAMES = ['אורי', 'בר', 'גל', 'טל', 'ליאור', 'עדי', 'רון', 'שיר', 'עומר', 'שחר', 'יובל', 'נועם', 'אריאל', 'חן', 'עידן'];
const clueKinds = [
  (a, b) => [`${a} לפני ${b} (לא בהכרח מיד).`, (w) => before(w, a, b)],
  (a, b) => [`${a} ו־${b} אינם זה ליד זה.`, (w) => !nextTo(w, a, b)],
  (a, b) => [`${a} ו־${b} זה ליד זה.`, (w) => nextTo(w, a, b)],
  (a, b) => [`בין ${a} לבין ${b} יש בדיוק אדם אחד.`, (w) => Math.abs(w.indexOf(a) - w.indexOf(b)) === 2],
  (a) => [`${a} אינו בקצה.`, (w) => w.indexOf(a) > 0 && w.indexOf(a) < w.length - 1],
  (a) => [`${a} באחד משני הקצוות.`, (w) => w.indexOf(a) === 0 || w.indexOf(a) === w.length - 1],
];
// Picks true clues until a single ordering remains, then drops the ones that are not needed.
function puzzle(r, people) {
  const solution = r.shuffle(people);
  const pool = r.shuffle(clueKinds.flatMap((k, ki) => solution.flatMap((a) => solution.filter((b) => b !== a && (k.length === 2 ? !([1, 2, 3].includes(ki) && a > b) : b === solution.find((x) => x !== a))).map((b) => k(a, b))))).filter(([, f]) => f(solution));
  let worlds = perms(people);
  const clues = [];
  for (const clue of pool) {
    const left = worlds.filter(clue[1]);
    if (left.length < worlds.length) { clues.push(clue); worlds = left; }
    if (worlds.length === 1) break;
  }
  for (let i = clues.length - 1; i >= 0; i--) {
    const rest = clues.filter((_, j) => j !== i);
    if (perms(people).filter((w) => rest.every(([, f]) => f(w))).length === 1) clues.splice(i, 1);
  }
  return { solution, text: clues.map(([t]) => `<li>${t}</li>`).join(''), ok: (w) => clues.every(([, f]) => f(w)) };
}
function lineQuestion(r) {
  const people = r.shuffle(NAMES).slice(0, 5);
  const { solution, text, ok } = puzzle(r, people);
  const pos = r.int(1, 3);
  const options = [solution[pos], ...r.shuffle(people.filter((n) => n !== solution[pos])).slice(0, 3)];
  return logic(`חמישה ילדים עומדים בתור. "לפני" פירושו קרוב יותר לראש התור. מי עומד במקום ה־${pos + 1}?<ul>${text}</ul>`, options[0], options.slice(1), `התור: ${solution.join(', ')}.`,
    { worlds: perms(people), given: ok, options: options.map((n) => (w) => w[pos] === n) });
}
function lineDrag(r) {
  const people = r.shuffle(NAMES).slice(0, 5);
  const { solution, text, ok } = puzzle(r, people);
  return drag(`חמישה חברים יושבים בשורה משמאל לימין. "לפני" פירושו משמאל. הושיבו אותם.<ul>${text}</ul>`, ['1 (שמאל)', '2', '3', '4', '5 (ימין)'], solution, `משמאל לימין: ${solution.join(', ')}.`, ok);
}
function code(r) {
  const all = Array.from({ length: 1000 }, (_, i) => String(i).padStart(3, '0')).filter((s) => new Set(s).size === 3);
  const score = (g, s) => { const exact = [...g].filter((d, i) => s[i] === d).length; return [exact, [...g].filter((d) => s.includes(d)).length - exact]; };
  const secret = r.pick(all);
  let left = all;
  const clues = [];
  for (const g of r.shuffle(all)) {
    const [e, o] = score(g, secret);
    if (e === 3 || e + o === 3) continue;
    const next = left.filter((s) => score(g, s).join() === `${e},${o}`);
    if (next.length < left.length * 0.55 || (next.length === 1 && left.length > 1)) { clues.push([g, e, o]); left = next; }
    if (left.length === 1) break;
  }
  const given = (s) => clues.every(([g, e, o]) => score(g, s).join() === `${e},${o}`);
  const wrongs = r.shuffle(all.filter((s) => s !== secret && score(s, secret)[0] + score(s, secret)[1] >= 2)).slice(0, 3);
  return logic(`מחפשים קוד של 3 ספרות שונות. בכל ניחוש נמסר כמה ספרות נכונות ונמצאות במקומן, וכמה נכונות אך לא במקומן.<table class="grid"><tr><th>ניחוש</th><th>במקומן</th><th>לא במקומן</th></tr>${clues.map(([g, e, o]) => `<tr><td>${g}</td><td>${e}</td><td>${o}</td></tr>`).join('')}</table>מה הקוד?`,
    secret, wrongs, 'רק הקוד הזה מתאים לכל הניחושים.', { worlds: all, given, options: [secret, ...wrongs].map((c) => (s) => s === c) });
}
function liars(r) {
  const people = r.shuffle(NAMES).slice(0, 4);
  for (;;) {
    const statements = people.map((me) => {
      const other = r.pick(people.filter((n) => n !== me));
      return r.pick([
        [`"${other} עשה זאת"`, (x) => x === other], [`"${other} לא עשה זאת"`, (x) => x !== other],
        ['"לא אני"', (x) => x !== me], [`"זה ${other} או אני"`, (x) => x === other || x === me],
      ]);
    });
    const truths = r.int(1, 3);
    const count = (x) => statements.filter(([, f]) => f(x)).length;
    const fit = people.filter((x) => count(x) === truths);
    if (fit.length !== 1 || new Set(statements.map(([t]) => t)).size < 4) continue;
    const answer = fit[0];
    return logic(`אחד מארבעה ילדים שבר את החלון. בדיוק ${['', 'אחד מהם אומר', 'שניים מהם אומרים', 'שלושה מהם אומרים'][truths]} אמת. מי שבר?<ul>${people.map((n, i) => `<li>${n}: ${statements[i][0]}.</li>`).join('')}</ul>`,
      answer, people.filter((n) => n !== answer), 'בודקים כל אפשרות וסופרים כמה אמירות נכונות.', { worlds: people, given: (x) => count(x) === truths, options: [answer, ...people.filter((n) => n !== answer)].map((n) => (x) => x === n) });
  }
}
const SETS = [
  ['חרוזים ירוקים', 'בקופסאות סגולות', 'קופסאות סגולות', 'בצורת משושה'], ['ספרי שירה', 'על מדפי עץ', 'מדפי עץ', 'ליד החלון'], ['עוגות שוקולד', 'במגשים כסופים', 'מגשים כסופים', 'במקרר העליון'],
  ['כלבים גדולים', 'בחצר הצפונית', 'כל מה שבחצר הצפונית', 'מאחורי גדר'], ['מכתבים דחופים', 'במעטפות אדומות', 'מעטפות אדומות', 'בתיק הדואר'], ['צמחי תבלין', 'בעציצי חרס', 'עציצי חרס', 'על האדנית'],
  ['כרטיסים מוזלים', 'בקופה השנייה', 'כל מה שנמכר בקופה השנייה', 'בפנקס הרישום'], ['אבנים שקופות', 'במגירות נעולות', 'מגירות נעולות', 'בחדר המנהל'], ['אופניים חשמליים', 'בחניון התחתון', 'כל מה שבחניון התחתון', 'בתחום המצלמה'],
];
function syllogism(r, n) {
  const [things, where, whereAll, prop] = SETS[n];
  const kinds = [0, 1, 2, 3, 4, 5, 6, 7].map((t) => ({ a: !!(t & 1), b: !!(t & 2), c: !!(t & 4) }));
  const worlds = Array.from({ length: 256 }, (_, m) => kinds.filter((_, i) => m & (1 << i)));
  const every = (w, x, y) => w.every((o) => !o[x] || o[y]);
  return logic(`נתון: ${things} נמצאים רק ${where}. ${whereAll} תמיד ${prop}. מה נובע מכך <strong>בוודאות</strong>?`,
    `אין ${things} שאינם ${prop}`, [`כל מה ש${prop} הוא ${things}`, `${where} יש רק ${things}`, `כל מה שנמצא ${prop} נמצא גם ${where}`], `${things} נמצאים ${where}, וכל מה שם ${prop}.`,
    { worlds, given: (w) => every(w, 'a', 'b') && every(w, 'b', 'c'), options: [(w) => every(w, 'a', 'c'), (w) => every(w, 'c', 'a'), (w) => every(w, 'b', 'a'), (w) => every(w, 'c', 'b')] });
}
function rule(r, n) {
  const [x, y] = [['מוחא כף', 'קופץ'], ['מרים יד', 'מרים רגל'], ['עומד', 'יושב'], ['שר', 'שורק'], ['מסתובב', 'כורע'], ['קורא בקול', 'כותב'], ['רץ', 'צועד'], ['מחייך', 'קורץ'], ['לוחש', 'צועק']][n];
  const cases = [[true, true], [true, false], [false, true], [false, false]]; // [tall does x, short does y]
  const c = r.pick([
    { text: `אם הגבוה ${x}, הנמוך ${y}. אם הנמוך ${y}, הגבוה ${x}.`, ok: ([a, b]) => a === b },
    { text: `אם הגבוה ${x}, הנמוך לא ${y}. אם הגבוה לא ${x}, הנמוך ${y}.`, ok: ([a, b]) => a !== b },
    { text: `אם הנמוך לא ${y}, גם הגבוה לא ${x}. אם הנמוך ${y}, הגבוה ${x}.`, ok: ([a, b]) => a === b },
  ]);
  const statements = [
    [`או ששניהם פועלים (הגבוה ${x}, הנמוך ${y}) או ששניהם נמנעים`, ([a, b]) => a === b],
    [`בדיוק אחד מהשניים פועל (הגבוה ${x} או הנמוך ${y}, לא שניהם)`, ([a, b]) => a !== b],
    [`הגבוה תמיד ${x}`, ([a]) => a],
    [`הנמוך אף פעם לא ${y}`, ([, b]) => !b],
  ];
  const good = cases.filter(c.ok);
  const right = statements.findIndex(([, f]) => good.every(f));
  const order = [statements[right], ...statements.filter((_, i) => i !== right)];
  return logic(`במשחק, שני משתתפים (גבוה ונמוך) פועלים לפי הכללים: ${c.text} מה נכון <strong>בוודאות</strong>?`, order[0][0], order.slice(1).map(([t]) => t), 'בודקים את ארבעת המצבים מול שני הכללים.',
    { worlds: cases, given: c.ok, options: order.map(([, f]) => (w) => f(w)) });
}
function matching(r) {
  const people = r.shuffle(NAMES).slice(0, 4);
  const things = r.pick([['פסנתר', 'גיטרה', 'כינור', 'חליל'], ['שחייה', 'ריצה', 'טיפוס', 'קשתות'], ['מדעים', 'היסטוריה', 'ספרות', 'אומנות'], ['תל אביב', 'חיפה', 'צפת', 'אילת']]);
  const solution = r.shuffle(things);
  const pool = r.shuffle(people.flatMap((n, i) => things.filter((t) => t !== solution[i]).map((t) => [`${n}: לא ${t}.`, (w) => w[i] !== t]))
    .concat(people.flatMap((n, i) => things.filter((t) => t !== solution[i]).map((t, k) => { const j = (i + k + 1) % 4; 
      return [`${n} בחר ${solution[i]} או ${t}, ו־${people[j]} לא בחר ${solution[i]}.`, (w) => (w[i] === solution[i] || w[i] === t) && w[j] !== solution[i]]; }))));
  let worlds = perms(things);
  const clues = [];
  for (const clue of pool) {
    const left = worlds.filter(clue[1]);
    if (left.length && left.length < worlds.length) { clues.push(clue); worlds = left; }
    if (worlds.length === 1) break;
  }
  for (let i = clues.length - 1; i >= 0; i--) {
    const rest = clues.filter((_, j) => j !== i);
    if (perms(things).filter((w) => rest.every(([, f]) => f(w))).length === 1) clues.splice(i, 1);
  }
  return drag(`ארבעה ילדים, כל אחד בחר דבר אחר מתוך: ${things.join(', ')}. התאימו לכל ילד את בחירתו.<ul>${clues.map(([t]) => `<li>${t}</li>`).join('')}</ul>`, people, solution, people.map((n, i) => `${n}: ${solution[i]}`).join(', '), (w) => clues.every(([, f]) => f(w)));
}
function days(r) {
  const D = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const today = r.int(0, 6);
  const [shift, back] = [r.int(3, 6), r.int(40, 120)];
  const known = D[(today - 1 + shift + 7) % 7];
  const answer = (((today + 2 - back) % 7) + 7) % 7;
  return logic(`בעוד ${shift} ימים מאתמול יהיה יום ${known}. איזה יום היה ${back} ימים לפני מחרתיים?`, `יום ${D[answer]}`, [1, 3, 5].map((k) => `יום ${D[(answer + k) % 7]}`), `היום יום ${D[today]}.`,
    { worlds: [0, 1, 2, 3, 4, 5, 6], given: (t) => D[(t - 1 + shift + 7) % 7] === known, options: [answer, (answer + 1) % 7, (answer + 3) % 7, (answer + 5) % 7].map((d) => (t) => (((t + 2 - back) % 7) + 7) % 7 === d) });
}
function socks(r) {
  const counts = r.shuffle([r.int(3, 5), r.int(6, 8), r.int(9, 12)]);
  const colors = ['אדומים', 'כחולים', 'ירוקים'];
  const sorted = [...counts].sort((a, b) => b - a);
  const answer = sorted[0] + sorted[1] + 1;
  return math(`בשק ${counts.map((c, i) => `${c} כדורים ${colors[i]}`).join(', ')}. כמה כדורים לפחות צריך להוציא בלי להסתכל כדי להבטיח שיהיה ביניהם לפחות כדור אחד <strong>מכל צבע</strong>?`, answer, three(answer, 3, sorted[0] + 2, sorted[1] + sorted[2] + 1), 'במקרה הגרוע מוציאים קודם את כל שני הצבעים הגדולים.', () => Math.max(counts[0] + counts[1], counts[0] + counts[2], counts[1] + counts[2]) + 1);
}
const RIDDLES = [
  ['אישה מצביעה על צעיר ואומרת: "אמו היא הבת היחידה של אמי". מי היא בשבילו?', 'אמו', ['דודתו', 'סבתו', 'אחותו']],
  ['איש מביט בתמונה ואומר: "אין לי אחים ואחיות, אבל אביו של האיש בתמונה הוא בנו של אבי". מי בתמונה?', 'בנו', ['הוא עצמו', 'אביו', 'אחיינו']],
  ['ילדה אומרת: "יש לי מספר שווה של אחים ואחיות". אחיה אומר: "יש לי אחיות פי שניים מאחים". כמה ילדים במשפחה?', '7', ['5', '6', '9']],
  ['אביו של דני הוא אחיה של מיכל. אמה של מיכל היא רות. מה רות בשביל דני?', 'סבתו', ['דודתו', 'אמו', 'בת דודתו']],
  ['לכל אחד מחמשת האחים יש אחות אחת. כמה ילדים במשפחה?', '6', ['5', '10', '11']],
  ['בנו של אחי אמי הוא, בשבילי:', 'בן דוד', ['אחיין', 'דוד', 'אח']],
  ['בחדר סבא, שני אבות, שני בנים ונכד. מהו המספר הקטן ביותר של אנשים שיכולים להיות בחדר?', '3', ['4', '5', '6']],
  ['אבא של יונתן הוא הבן של סבתא לאה. לסבתא לאה בן אחד ובת אחת, תמר. מה יונתן בשביל תמר?', 'אחיין', ['בן', 'אח', 'בן דוד']],
  ['גבר אומר: "הנער הזה הוא בנה של אשתו של הבן היחיד של אמי". מי הנער בשביל הגבר, אם אשתו נשואה לו בלבד ואין לה ילדים מאחרים?', 'בנו', ['אחיינו', 'אחיו', 'נכדו']],
];
const riddle = (n) => {
  const [text, right, wrongs] = RIDDLES[n];
  return choice(p(text), right, wrongs, 'בונים את אילן היוחסין צעד אחר צעד.');
};

// ---------- Shapes ----------
const COL = ['#007f80', '#d35400', '#6c3483'];
const glyph = (kind, x, y, r, fill, col) => {
  const at = `fill="${fill === 1 ? col : fill === 2 ? '#bbb' : 'none'}" stroke="${col}" stroke-width="2.5"`;
  if (kind === 0) return `<circle cx="${x}" cy="${y}" r="${r}" ${at}/>`;
  if (kind === 1) return `<rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" ${at}/>`;
  if (kind === 2) return `<path d="M${x} ${y - r}L${x + r} ${y + r}H${x - r}Z" ${at}/>`;
  return `<path d="M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z" ${at}/>`;
};
// outer: frame shape; inner/n/fill: small shapes inside; dot: corner 0-3; tick: one of 4 sides
function figure({ outer, inner, n, fill, dot, tick, color = 0 }) {
  const col = COL[color];
  let s = '';
  if (outer !== undefined) s += outer === 0 ? '<circle cx="40" cy="40" r="30" fill="none" stroke="#333" stroke-width="2"/>' : outer === 1 ? '<rect x="11" y="11" width="58" height="58" fill="none" stroke="#333" stroke-width="2"/>' : '<path d="M40 5L75 40L40 75L5 40Z" fill="none" stroke="#333" stroke-width="2"/>';
  const spots = [[[40, 40]], [[31, 40], [49, 40]], [[40, 29], [31, 48], [49, 48]]][n - 1];
  s += spots.map(([x, y]) => glyph(inner, x, y, 7, fill, col)).join('');
  if (dot !== undefined) s += `<circle cx="${[7, 73, 73, 7][dot]}" cy="${[7, 7, 73, 73][dot]}" r="4.5" fill="#222"/>`;
  if (tick !== undefined) s += `<path d="${['M32 2H48', 'M78 32V48', 'M32 78H48', 'M2 32V48'][tick]}" stroke="#c0392b" stroke-width="4"/>`;
  return `<svg width="80" height="80" viewBox="0 0 80 80" role="img">${s}</svg>`;
}
const LETTERS = ['א', 'ב', 'ג', 'ד'];
function shapeChoice(stem, pictures, explain) {
  const q = choice(stem, pictures[0], pictures.slice(1), explain, { visual: true, verify: () => new Set(pictures).size === 4 });
  q.choices = q.choices.map((c, i) => `${c}<span>${LETTERS[i]}</span>`);
  return q;
}
const RANGE = { outer: [0, 1, 2], inner: [0, 1, 2, 3], n: [1, 2, 3], fill: [0, 1, 2], dot: [0, 1, 2, 3], tick: [0, 1, 2, 3], color: [0, 1, 2] };
// Wrong options differ from the answer in exactly one of the attributes that matter.
const wrongSpecs = (r, answer, keys) => r.shuffle(keys).concat(keys).slice(0, 3).reduce((out, k) => {
  const used = new Set([figure(answer), ...out.map(figure)]);
  const options = r.shuffle(RANGE[k].map((v) => ({ ...answer, [k]: v }))).filter((x) => !used.has(figure(x)));
  return [...out, options[0]];
}, []);
const WORDS = { outer: 'המסגרת', inner: 'הצורה הפנימית', n: 'מספר הצורות', fill: 'המילוי', dot: 'מקום הנקודה', tick: 'מקום הקו האדום', color: 'הצבע' };
function matrixPuzzle(r, keys) {
  const base = { inner: r.int(0, 3), n: 1, fill: 0, color: 0 };
  // Each attribute gets its own law: a Latin square in one of two directions, or a step along rows/columns.
  const laws = r.shuffle([(i, j) => (i + j) % 3, (i, j) => (j - i + 3) % 3, (i) => i, (i, j) => j]);
  const rules = keys.map((k, x) => {
    const values = r.shuffle(RANGE[k]).slice(0, 3);
    if (k === 'dot' || k === 'tick') { const [di, dj, s] = [r.int(1, 3), r.pick([1, 3]), r.int(0, 3)]; return [k, (i, j) => (s + di * i + dj * j) % 4]; }
    return [k, (i, j) => values[laws[x % 4](i, j)]];
  });
  const cell = (i, j) => Object.fromEntries([...Object.entries(base), ...rules.map(([k, f]) => [k, f(i, j)])]);
  const cells = [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => figure(cell(i, j)))).slice(0, 8);
  const answer = cell(2, 2);
  return shapeChoice(p('בחרו את הצורה החסרה (כל שורה נקראת משמאל לימין):') + `<div class="matrix">${cells.map((c) => `<div>${c}</div>`).join('')}<div>?</div></div>`,
    [answer, ...wrongSpecs(r, answer, keys)].map(figure), `יש לעקוב בנפרד אחר ${keys.map((k) => WORDS[k]).join(', ')}.`);
}
function sequencePuzzle(r, keys) {
  const base = { inner: r.int(0, 3), n: 1, fill: 0, color: 0 };
  const rules = keys.map((k) => {
    const values = r.shuffle(RANGE[k]);
    const step = k === 'dot' || k === 'tick' ? r.pick([1, 3]) : 1;
    const start = r.int(0, values.length - 1);
    if (k === 'dot' || k === 'tick') return [k, (i) => (start + step * i) % 4];
    if (k === 'fill') return [k, (i) => values[i % 2]];
    return [k, (i) => values[(start + i) % 3]];
  });
  const cell = (i) => Object.fromEntries([...Object.entries(base), ...rules.map(([k, f]) => [k, f(i)])]);
  const answer = cell(5);
  return shapeChoice(p('מה הצורה הבאה בסדרה (משמאל לימין)?') + `<div class="row">${[0, 1, 2, 3, 4].map((i) => `<div>${figure(cell(i))}</div>`).join('')}<div>?</div></div>`,
    [answer, ...wrongSpecs(r, answer, keys)].map(figure), `כל תכונה מתקדמת בקצב משלה: ${keys.map((k) => WORDS[k]).join(', ')}.`);
}
// Line figures: in every row the third picture holds the lines that appear in exactly one of the first two
// (or in both, or in either).
const SEGMENTS = ['M15 15H65', 'M65 15V65', 'M15 65H65', 'M15 15V65', 'M15 15L65 65', 'M65 15L15 65', 'M40 15V65', 'M15 40H65'];
const lines = (set) => `<svg width="80" height="80" viewBox="0 0 80 80" role="img"><rect x="1" y="1" width="78" height="78" fill="none" stroke="#ddd"/>${[...set].sort().map((i) => `<path d="${SEGMENTS[i]}" stroke="#222" stroke-width="3.5" stroke-linecap="round"/>`).join('')}</svg>`;
const OPS = [
  ['קווים שמופיעים רק באחד משני הציורים הראשונים', (a, b) => (a || b) && !(a && b)],
  ['רק הקווים המשותפים לשני הציורים הראשונים', (a, b) => a && b],
  ['כל הקווים של שני הציורים הראשונים יחד', (a, b) => a || b],
];
function linePuzzle(r, kind) {
  const [words, op] = OPS[kind];
  const all = [...SEGMENTS.keys()];
  const combine = (a, b) => all.filter((i) => op(a.includes(i), b.includes(i)));
  for (;;) {
    const rows = [0, 1, 2].map(() => {
      const shared = r.shuffle(all).slice(0, 2);
      const rest = r.shuffle(all.filter((i) => !shared.includes(i)));
      const a = [...shared, ...rest.slice(0, 2)];
      const b = [...shared.slice(0, r.int(1, 2)), ...rest.slice(2, 4)];
      return [a, b, combine(a, b)];
    });
    if (rows.some((row) => row[2].length === 0)) continue;
    const [a, b, answer] = rows[2];
    const toggle = (set, i) => (set.includes(i) ? set.filter((x) => x !== i) : [...set, i]);
    const others = OPS.map(([, f]) => all.filter((i) => f(a.includes(i), b.includes(i))));
    const pictures = [...new Set([answer, ...others, toggle(answer, r.pick(all)), toggle(answer, a[0]), toggle(answer, b[2])].filter((s) => s.length).map(lines))].slice(0, 4);
    if (pictures.length < 4) continue;
    const cells = rows.flat().slice(0, 8).map(lines);
    return shapeChoice(p('בחרו את הציור החסר (כל שורה נקראת משמאל לימין):') + `<div class="matrix">${cells.map((c) => `<div>${c}</div>`).join('')}<div>?</div></div>`, pictures, `בכל שורה, בציור השלישי: ${words}.`);
  }
}

// All nine exams are built together, so a puzzle that already appeared is drawn again.
const seen = new Set();
const unique = (make) => {
  for (let tries = 0; tries < 200; tries++) {
    const q = make();
    const key = q.html + (q.choices ?? []).join();
    if (!seen.has(key)) { seen.add(key); return q; }
  }
  throw new Error('generator has too few variations');
};
const built = [];
export function generate(exam) {
  while (built.length < exam) built.push(build(built.length + 1));
  return built[exam - 1];
}
function build(exam) {
  const r = (section) => rng(9000 + exam * 101 + section * 7);
  const n = exam - 1;

  const s = r(1);
  // 12 of the 14 series kinds per exam, kept in rough order of difficulty.
  const skip = [n % 14, (n + 7) % 14];
  const seriesPart = seriesKinds.filter((_, i) => !skip.includes(i)).map((kind) => unique(() => kind(s)));

  const m = r(2);
  const mskip = [n % 14, (n + 5) % 14];
  const mathPart = mathKinds.filter((_, i) => !mskip.includes(i)).map((kind) => unique(() => kind(m)));

  const l = r(3);
  const logicPart = [
    () => syllogism(l, n), () => riddle(n), () => rule(l, n), () => days(l), () => lineQuestion(l), () => socks(l),
    () => liars(l), () => matching(l), () => code(l), () => lineDrag(l), () => liars(l), () => lineQuestion(l),
  ].map(unique);

  const g = r(4);
  const pickKeys = (count) => g.shuffle(['outer', 'inner', 'n', 'fill', 'dot', 'tick', 'color']).slice(0, count);
  const shapesPart = [
    matrixPuzzle(g, pickKeys(2)), sequencePuzzle(g, pickKeys(2)), matrixPuzzle(g, pickKeys(3)), linePuzzle(g, 2),
    matrixPuzzle(g, pickKeys(3)), sequencePuzzle(g, pickKeys(3)), linePuzzle(g, 1), matrixPuzzle(g, pickKeys(3)),
    sequencePuzzle(g, pickKeys(3)), linePuzzle(g, 0), matrixPuzzle(g, pickKeys(4)), sequencePuzzle(g, pickKeys(4)),
  ];
  return { series: seriesPart, logic: logicPart, math: mathPart, shapes: shapesPart };
}
