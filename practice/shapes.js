// 90 shape questions, ordered easy to hard (30 per level). `next` completes a row of pictures,
// `grid` completes a 3x3 table; `odd` picks the one that differs and `like` completes a pair.
import { choice, draw, grid, next, matrix, sequence } from '../exams/lib.js?v=6';

const S = ['circle', 'square', 'triangle', 'diamond'];
const pick = (list, i) => list[((i % list.length) + list.length) % list.length];
const NAMES = ['א', 'ב', 'ג', 'ד'];
// Keeps angles in 0-359, so a full turn and no turn are the same picture and never appear as two options.
const turn = (deg) => ((deg % 360) + 360) % 360;

const pictured = (stem, specs, explain) => {
  const [right, ...wrongs] = specs.map(draw);
  const q = choice(stem, right, wrongs, explain, { visual: true, verify: () => new Set(specs.map(draw)).size === 4 });
  q.choices = q.choices.map((c, i) => `${c}<span>${NAMES[i]}</span>`);
  return q;
};
const odd = (different, others, explain) => pictured('<p>איזו צורה שונה מכל האחרות?</p>', [different, ...others], explain);
// a changes into b; which picture does c change into?
const like = (a, b, c, answer, wrongs, explain) => pictured(
  '<p>הצורה השנייה נוצרה מהראשונה לפי כלל מסוים. מה נוצר לפי אותו כלל מהצורה השלישית?</p>' +
  `<div class="row"><div>${draw(a)}</div><div>${draw(b)}</div></div><div class="row"><div>${draw(c)}</div><div>?</div></div>`,
  [answer, ...wrongs], explain);

export default [
  // Easy
  next((i) => ({ s: 'circle', n: i + 1 }), 'בכל צעד נוסף עיגול אחד.'),
  next((i) => ({ s: pick(['circle', 'square'], i) }), 'עיגול וריבוע לסירוגין.'),
  next((i) => ({ s: 'square', f: i % 2 === 1 }), 'ריבוע ריק וריבוע מלא לסירוגין.'),
  odd({ s: 'circle' }, [{ s: 'square' }, { s: 'square', c: 'o' }, { s: 'square', c: 'v' }], 'שלוש הצורות האחרות הן ריבועים.'),
  next((i) => ({ s: 'triangle', c: pick(['t', 'o'], i) }), 'הצבעים מתחלפים לסירוגין.'),
  next((i) => ({ s: 'square', n: 5 - i }), 'בכל צעד יורד ריבוע אחד.'),
  odd({ s: 'triangle', f: true }, [{ s: 'circle' }, { s: 'square' }, { s: 'triangle' }], 'רק היא צורה מלאה.'),
  like({ s: 'circle' }, { s: 'circle', f: true }, { s: 'square' }, { s: 'square', f: true },
    [{ s: 'square' }, { s: 'circle', f: true }, { s: 'triangle', f: true }], 'הצורה מתמלאת בצבע.'),
  next((i) => ({ s: pick(['circle', 'square', 'triangle'], i) }), 'שלוש צורות חוזרות לפי הסדר: עיגול, ריבוע, משולש.'),
  like({ s: 'square' }, { s: 'square', n: 2 }, { s: 'circle' }, { s: 'circle', n: 2 },
    [{ s: 'circle' }, { s: 'square', n: 2 }, { s: 'circle', n: 3 }], 'מספר הצורות גדל מאחת לשתיים.'),
  odd({ s: 'diamond', n: 2 }, [{ s: 'diamond', n: 3 }, { s: 'circle', n: 3 }, { s: 'square', n: 3 }], 'בכל האחרות יש שלוש צורות, ובה רק שתיים.'),
  next((i) => ({ s: 'arrow', a: turn(90 * i) }), 'החץ מסתובב ברבע סיבוב עם כיוון השעון.'),
  next((i) => ({ dot: i % 4, s: 'circle' }), 'הנקודה עוברת בין הפינות עם כיוון השעון.'),
  like({ s: 'triangle', c: 't' }, { s: 'triangle', c: 'o' }, { s: 'diamond', c: 't' }, { s: 'diamond', c: 'o' },
    [{ s: 'diamond', c: 't' }, { s: 'triangle', c: 'o' }, { s: 'diamond', c: 'v' }], 'הצבע הירקרק הופך לכתום, והצורה נשארת.'),
  grid((r, c) => ({ s: S[r], n: c + 1 }), 'בכל שורה אותה צורה, ובכל עמודה אותו מספר צורות.'),
  grid((r, c) => ({ s: S[c], c: pick(['t', 'o', 'v'], r) }), 'בכל עמודה אותה צורה, ובכל שורה אותו צבע.'),
  next((i) => ({ s: 'circle', inner: pick(['square', 'triangle'], i) }), 'הצורה הפנימית מתחלפת: ריבוע, משולש.'),
  odd({ s: 'square', inner: 'square' }, [{ s: 'circle', inner: 'triangle' }, { s: 'square', inner: 'circle' }, { s: 'triangle', inner: 'square' }], 'רק בה הצורה הפנימית זהה לצורה החיצונית.'),
  next((i) => ({ s: 'diamond', n: pick([1, 3], i), f: true }), 'מספר המעוינים מתחלף: אחד, שלושה.'),
  grid((r, c) => ({ s: S[r], f: c === 2 }), 'בכל שורה אותה צורה, והשלישית מלאה.'),
  next((i) => ({ s: 'triangle', n: i + 1 }), 'בכל צעד נוסף משולש אחד.'),
  next((i) => ({ s: pick(['diamond', 'triangle'], i) }), 'מעוין ומשולש לסירוגין.'),
  next((i) => ({ s: 'circle', f: i % 2 === 0 }), 'עיגול מלא ועיגול ריק לסירוגין.'),
  odd({ s: 'circle', f: true }, [{ s: 'diamond', f: true }, { s: 'diamond', f: true, c: 'o' }, { s: 'diamond', f: true, c: 'v' }], 'שלוש הצורות האחרות הן מעוינים.'),
  like({ s: 'circle' }, { s: 'circle', n: 3 }, { s: 'triangle' }, { s: 'triangle', n: 3 },
    [{ s: 'triangle' }, { s: 'triangle', n: 2 }, { s: 'circle', n: 3 }], 'מספר הצורות גדל מאחת לשלוש.'),
  next((i) => ({ s: 'arrow', a: turn(180 * i) }), 'החץ מתהפך בכל צעד: למעלה, למטה.'),
  next((i) => ({ s: 'square', inner: 'circle', c: pick(['t', 'o', 'v'], i) }), 'שלושה צבעים חוזרים לפי הסדר.'),
  like({ s: 'diamond', f: true }, { s: 'diamond' }, { s: 'circle', f: true }, { s: 'circle' },
    [{ s: 'circle', f: true }, { s: 'diamond' }, { s: 'circle', n: 2 }], 'הצורה המלאה מתרוקנת.'),
  grid((r, c) => ({ s: S[c], n: r + 1 }), 'בכל עמודה אותה צורה, ובכל שורה אותו מספר צורות.'),
  odd({ s: 'circle' }, [{ s: 'circle', inner: 'square' }, { s: 'square', inner: 'triangle' }, { s: 'triangle', inner: 'circle' }], 'רק בה אין צורה פנימית.'),

  // Medium
  next((i) => ({ s: pick(['circle', 'square'], i), f: pick([false, false, true, true], i) }), 'הצורה מתחלפת בכל צעד, והמילוי כל שני צעדים.'),
  grid((r, c) => ({ s: pick(S.slice(0, 3), r + c) }), 'בכל שורה ובכל עמודה כל צורה מופיעה פעם אחת.'),
  next((i) => ({ s: 'arrow', a: turn(45 * i) }), 'החץ מסתובב בשמינית סיבוב עם כיוון השעון.'),
  odd({ s: 'triangle', n: 2, f: true }, [{ s: 'circle', n: 2 }, { s: 'square', n: 2 }, { s: 'diamond', n: 2 }], 'רק בה הצורות מלאות.'),
  like({ s: 'square', inner: 'circle' }, { s: 'circle', inner: 'square' }, { s: 'triangle', inner: 'diamond' }, { s: 'diamond', inner: 'triangle' },
    [{ s: 'triangle', inner: 'diamond' }, { s: 'diamond', inner: 'diamond' }, { s: 'triangle', inner: 'triangle' }], 'הצורה הפנימית והחיצונית מתחלפות ביניהן.'),
  grid((r, c) => ({ s: S[r], n: c + 1, f: r === 1 }), 'בשורה: אותה צורה, ומספרה עולה. המילוי קבוע לכל שורה.'),
  next((i) => ({ s: 'square', dot: (3 * i) % 4, f: i % 2 === 1 }), 'הנקודה נעה נגד כיוון השעון, והמילוי מתחלף.'),
  grid((r, c) => ({ s: S[c], c: pick(['t', 'o', 'v'], r + c) }), 'כל עמודה היא צורה אחת, ובכל שורה ובכל עמודה מופיע כל צבע פעם אחת.'),
  like({ s: 'circle', n: 4 }, { s: 'circle', n: 2 }, { s: 'square', n: 2, f: true }, { s: 'square', f: true },
    [{ s: 'square' }, { s: 'square', n: 4, f: true }, { s: 'circle', f: true }], 'מספר הצורות קטן פי 2.'),
  next((i) => ({ s: pick(['triangle', 'diamond', 'circle'], i), n: i < 3 ? 1 : 2, c: pick(['t', 'o', 'v'], i) }), 'שלוש צורות ושלושה צבעים חוזרים, ואחרי כל מחזור נוספת צורה.'),
  grid((r, c) => ({ s: 'circle', inner: S[c], c: pick(['t', 'o', 'v'], r) }), 'הצורה הפנימית נקבעת לפי העמודה, והצבע לפי השורה.'),
  next((i) => ({ s: 'flag', a: turn(-90 * i) }), 'הדגל מסתובב ברבע סיבוב נגד כיוון השעון.'),
  odd({ s: 'arrow', a: 90 }, [{ s: 'arrow' }, { s: 'arrow', c: 'o' }, { s: 'arrow', c: 'v' }], 'כל האחרים מצביעים כלפי מעלה.'),
  grid((r, c) => ({ s: S[r], n: ((r + c) % 3) + 1 }), 'בכל שורה צורה אחת, והמספרים 1, 2, 3 מופיעים בכל שורה ועמודה.'),
  next((i) => ({ s: 'circle', n: pick([1, 2, 3], i), f: i % 2 === 1 }), 'מספר העיגולים חוזר 1, 2, 3, והמילוי מתחלף בכל צעד.'),
  like({ s: 'arrow' }, { s: 'arrow', a: 180 }, { s: 'flag', a: 90 }, { s: 'flag', a: 270 },
    [{ s: 'flag', a: 90 }, { s: 'flag' }, { s: 'flag', a: 180 }], 'חצי סיבוב.'),
  grid((r, c) => ({ s: S[r], f: (r + c) % 2 === 0 }), 'מלא וריק לסירוגין, כמו בלוח שחמט. בכל שורה צורה אחת.'),
  next((i) => ({ s: 'square', inner: pick(['circle', 'triangle', 'diamond'], i), f: false, c: pick(['t', 'o'], i) }), 'הצורה הפנימית חוזרת במחזור של 3, והצבע במחזור של 2.'),
  grid((r, c) => ({ s: 'arrow', a: turn(90 * c), c: pick(['t', 'o', 'v'], r) }), 'בכל שורה החץ מסתובב ברבע סיבוב, ובכל שורה צבע אחר.'),
  odd({ s: 'square', inner: 'circle', f: false, c: 'o' }, [{ s: 'circle', inner: 'square' }, { s: 'triangle', inner: 'circle' }, { s: 'diamond', inner: 'triangle' }], 'רק היא כתומה.'),
  grid((r, c) => ({ s: S[r], dot: c }), 'בכל שורה אותה צורה, והנקודה עוברת לפינה הבאה עם כיוון השעון.'),
  next((i) => ({ s: 'arrow', a: turn(-45 * i) }), 'החץ מסתובב בשמינית סיבוב נגד כיוון השעון.'),
  like({ s: 'circle', dot: 0 }, { s: 'circle', dot: 1 }, { s: 'square', dot: 2 }, { s: 'square', dot: 3 },
    [{ s: 'square', dot: 2 }, { s: 'square', dot: 0 }, { s: 'square', dot: 1 }], 'הנקודה עוברת לפינה הבאה עם כיוון השעון.'),
  grid((r, c) => ({ s: 'square', n: ((r + c) % 3) + 1, c: pick(['t', 'o', 'v'], r) }), 'בכל שורה צבע אחד, והמספרים 1, 2, 3 מופיעים בכל שורה ובכל עמודה.'),
  next((i) => ({ s: pick(['square', 'diamond'], i), dot: i % 4 }), 'הצורה מתחלפת בכל צעד, והנקודה מתקדמת עם כיוון השעון.'),
  odd({ s: 'square', dot: 2 }, [{ s: 'circle', dot: 0 }, { s: 'triangle', dot: 0 }, { s: 'diamond', dot: 0 }], 'בכל האחרות הנקודה בפינה השמאלית העליונה.'),
  grid((r, c) => ({ s: pick(S.slice(0, 3), r + c), f: c === 1 }), 'בכל שורה ובכל עמודה כל צורה מופיעה פעם אחת, והעמודה האמצעית מלאה.'),
  next((i) => ({ s: pick(['square', 'triangle'], i), n: pick([1, 2, 3], i) }), 'הצורה מתחלפת בכל צעד, והמספר חוזר 1, 2, 3.'),
  like({ s: 'arrow' }, { s: 'arrow', a: 90 }, { s: 'flag' }, { s: 'flag', a: 90 },
    [{ s: 'flag' }, { s: 'flag', a: 180 }, { s: 'flag', a: 270 }], 'רבע סיבוב עם כיוון השעון.'),
  grid((r, c) => ({ s: S[r], inner: pick(S.slice(0, 3), r + c) }), 'בכל שורה צורה חיצונית אחת, וכל צורה פנימית מופיעה פעם אחת בכל שורה ובכל עמודה.'),

  // Hard
  grid((r, c) => ({ s: pick(S.slice(0, 3), r + c), c: pick(['t', 'o', 'v'], r + 2 * c) }), 'בכל שורה ובכל עמודה כל צורה וכל צבע מופיעים פעם אחת.'),
  next((i) => ({ s: 'arrow', a: turn((45 * i * (i + 1)) / 2) }), 'הסיבוב גדל בכל צעד: 45 מעלות, אחר כך 90, 135 ו־180.'),
  grid((r, c) => ({ s: S[r], n: r + c + 1 }), 'בכל צעד ימינה או למטה מספר הצורות גדל באחת.'),
  next((i) => ({ s: pick(S.slice(0, 3), i), n: pick([1, 2], i), f: pick([false, false, true, true], i) }), 'הצורה במחזור של 3, המספר במחזור של 2, והמילוי מתחלף כל שני צעדים.'),
  grid((r, c) => ({ s: pick(S.slice(0, 3), 2 * r + c), inner: pick(S.slice(0, 3), r + c) }), 'בכל שורה ובכל עמודה כל צורה חיצונית וכל צורה פנימית מופיעות פעם אחת.'),
  like({ s: 'circle', inner: 'triangle' }, { s: 'circle', inner: 'triangle', c: 'o', dot: 0 }, { s: 'square', inner: 'circle' }, { s: 'square', inner: 'circle', c: 'o', dot: 0 },
    [{ s: 'square', inner: 'circle', c: 'o' }, { s: 'square', inner: 'circle', dot: 0 }, { s: 'circle', inner: 'square', c: 'o', dot: 0 }], 'הצורה נצבעת בכתום, ונוספת נקודה בפינה השמאלית העליונה.'),
  grid((r, c) => ({ s: S[c], n: ((2 * r + c) % 3) + 1, f: r === 2 }), 'העמודה קובעת את הצורה, בכל שורה מופיעים 1, 2, 3, והשורה התחתונה מלאה.'),
  next((i) => ({ s: 'circle', dot: (i * (i + 1)) / 2 % 4 }), 'הנקודה מתקדמת עם כיוון השעון בפינה אחת, אחר כך בשתיים, בשלוש ובארבע.'),
  grid((r, c) => ({ s: pick(S.slice(0, 3), r + 2 * c), n: ((r + c) % 3) + 1 }), 'בכל שורה ובכל עמודה כל צורה וכל מספר מופיעים פעם אחת.'),
  odd({ s: 'square', n: 3, f: true }, [{ s: 'circle', n: 2, f: true }, { s: 'square', n: 4, f: true }, { s: 'triangle', n: 2, f: true }], 'בכל האחרות מספר הצורות זוגי.'),
  grid((r, c) => ({ s: 'arrow', a: turn(90 * (r + c)), c: pick(['t', 'o', 'v'], c) }), 'בכל צעד ימינה או למטה החץ מסתובב ברבע סיבוב. הצבע נקבע לפי העמודה.'),
  next((i) => ({ s: 'square', n: [1, 2, 4, 1, 2][i], c: pick(['t', 'o'], i) }), 'המספר מוכפל: 1, 2, 4, וחוזר חלילה. הצבע מתחלף.'),
  grid((r, c) => ({ s: S[r], f: c > 0, c: c === 2 ? 'o' : 't' }), 'בכל שורה: ריקה, אחר כך מלאה, ואחר כך מלאה בכתום.'),
  like({ s: 'circle', n: 2 }, { s: 'square', n: 3 }, { s: 'triangle', n: 3 }, { s: 'diamond', n: 4 },
    [{ s: 'diamond', n: 3 }, { s: 'triangle', n: 4 }, { s: 'diamond', n: 2 }], 'עוברים לצורה הבאה ברשימה (עיגול, ריבוע, משולש, מעוין), ומספרה גדל ב־1.'),
  grid((r, c) => ({ s: pick(S.slice(0, 3), r + c), dot: (r + c) % 4 }), 'בכל צעד ימינה או למטה הצורה מתקדמת במחזור והנקודה עוברת לפינה הבאה.'),
  next((i) => ({ s: pick(S, i), inner: pick(S, i + 1) }), 'הצורה הפנימית הופכת לחיצונית בצעד הבא.'),
  grid((r, c) => ({ s: pick(S.slice(0, 3), 2 * r + c), c: pick(['t', 'o', 'v'], r + c), f: c === r }), 'כל צורה וכל צבע פעם אחת בכל שורה ועמודה, והאלכסון הראשי מלא.'),
  next((i) => ({ s: 'arrow', a: turn(90 * i), n: pick([1, 2, 3], i), c: pick(['t', 'o'], i) }), 'החצים מסתובבים ברבע סיבוב, מספרם חוזר 1, 2, 3, והצבע מתחלף.'),
  grid((r, c) => ({ s: S[(r + c) % 4], n: ((r - c + 3) % 3) + 1, c: pick(['t', 'o', 'v'], r) }), 'הצורה מתקדמת במחזור של 4, הצבע נקבע לפי השורה, והמספרים 1, 2, 3 מופיעים בכל שורה.'),
  next((i) => ({ s: pick(S, i), n: [1, 2, 3, 2, 1][i], f: i % 2 === 0 }), 'הצורות חוזרות במחזור של 4, המספר עולה ואז יורד, והמילוי מתחלף.'),
  grid((r, c) => ({ s: S[r], n: [[1, 2, 3], [3, 1, 4], [2, 2, 4]][r][c] }), 'בכל שורה מספר הצורות בתמונה השלישית הוא הסכום של שתי הראשונות: 2+2=4.'),
  next((i) => ({ s: 'arrow', a: turn(90 * i), dot: (3 * i) % 4 }), 'החץ מסתובב עם כיוון השעון, והנקודה נעה נגד כיוון השעון.'),
  like({ s: 'square', n: 2 }, { s: 'square', n: 4, f: true }, { s: 'circle' }, { s: 'circle', n: 2, f: true },
    [{ s: 'circle', n: 2 }, { s: 'circle', f: true }, { s: 'circle', n: 4, f: true }], 'מספר הצורות מוכפל ב־2, והן מתמלאות.'),
  grid((r, c) => ({ s: pick(S.slice(0, 3), r + 2 * c), c: pick(['t', 'o', 'v'], r + c), f: r === 1 }), 'כל צורה וכל צבע פעם אחת בכל שורה ובכל עמודה, ורק השורה האמצעית מלאה.'),
  next((i) => ({ s: pick(S.slice(0, 3), i), c: pick(['t', 'o'], i), dot: i % 4 }), 'הצורה במחזור של 3, הצבע במחזור של 2, והנקודה מתקדמת עם כיוון השעון במחזור של 4.'),
  odd({ s: 'arrow', a: 45, dot: 3 }, [{ s: 'arrow', a: 135, dot: 2 }, { s: 'arrow', a: 225, dot: 3 }, { s: 'arrow', a: 315, dot: 0 }], 'בכל האחרות החץ מצביע אל הנקודה, וכאן הוא מצביע הרחק ממנה.'),
  grid((r, c) => ({ s: S[r], f: [[true, false, true], [true, true, false], [false, true, true]][r][c] }), 'התמונה השלישית מלאה רק כשבדיוק אחת משתי הראשונות מלאה.'),
  next((i) => ({ s: 'arrow', a: turn(45 * i * (i + 1)) }), 'הסיבוב גדל בכל צעד ברבע: רבע סיבוב, חצי, שלושה רבעים, ואז סיבוב שלם שמחזיר לאותו מצב.'),
  grid((r, c) => ({ s: 'flag', a: turn(90 * (r + 2 * c)), c: pick(['t', 'o', 'v'], r) }), 'בכל צעד ימינה הדגל עושה חצי סיבוב, ובכל צעד למטה רבע סיבוב. הצבע נקבע לפי השורה.'),
  next((i) => ({ s: pick(S, i), inner: pick(S, i + 2), c: pick(['t', 'o', 'v'], i) }), 'הצורות מתחלפות בסדר קבוע של 4, הצורה הפנימית מקדימה בשני צעדים, והצבע במחזור של 3.'),
];
