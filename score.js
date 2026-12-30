export const isQuestion = (p) => p.type === 'choice' || p.type === 'text' || p.type === 'drag';

// One minute per question.
export const sectionSeconds = (section) => section.pages.filter(isQuestion).length * 60;

export function isAnswered(p, a) {
  if (p.type === 'drag') return Array.isArray(a) && a.every((t) => t !== null);
  if (p.type === 'text') return typeof a === 'string' && a.trim() !== '';
  return p.type === 'choice' && Number.isInteger(a);
}

export function isCorrect(p, a) {
  if (p.answer === undefined || !isAnswered(p, a)) return false;
  if (p.type === 'drag') return [p.answer, ...(p.also ?? [])].some((order) => order.every((t, i) => a[i] === t));
  if (p.type === 'text') return a.trim() === String(p.answer);
  return a === p.answer;
}
