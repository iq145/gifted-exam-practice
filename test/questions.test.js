import test from 'node:test';
import assert from 'node:assert/strict';
import exam1 from '../exams/exam1.js';
import exam2 from '../exams/exam2.js';
import exam3 from '../exams/exam3.js';
import { isCorrect, isQuestion } from '../score.js';

const exams = [exam1, exam2, exam3];

test('every exam is complete: six sections of 12 questions', () => {
  for (const e of exams) {
    assert.equal(e.sections.length, 6);
    for (const s of e.sections) assert.equal(s.pages.filter(isQuestion).length, 12, `${e.id} ${s.title}`);
  }
});

test('every question has a valid answer, distinct options and an explanation', () => {
  for (const e of exams) for (const q of e.sections.flatMap((s) => s.pages)) {
    const where = `${e.id}: ${q.html.slice(0, 200)}`;
    assert.ok(q.explain, where);
    assert.ok(isCorrect(q, q.type === 'text' ? String(q.answer) : q.answer), where);
    if (q.type === 'choice') {
      assert.equal(q.choices.length, 4, where);
      assert.equal(new Set(q.choices.map((c) => c.replace(/<span>.<\/span>$/, ''))).size, 4, `duplicate options. ${where}`);
    }
  }
});

test('computed checks agree with the marked answers', () => {
  for (const e of exams) for (const s of e.sections) s.pages.forEach((q, i) => {
    if (q.verify) assert.ok(q.verify(), `${e.id} ${s.title} question ${i + 1}`);
  });
});

test('no question text is repeated', () => {
  const all = exams.flatMap((e) => e.sections.flatMap((s) => s.pages.map((q) => q.html + (q.visual ? q.choices.join() : q.choices?.join() ?? ''))));
  assert.equal(new Set(all).size, all.length);
});

test('unanswered and wrong answers score nothing', () => {
  assert.equal(isCorrect({ type: 'choice', answer: 0 }, undefined), false);
  assert.equal(isCorrect({ type: 'text', answer: '7' }, '8'), false);
  assert.equal(isCorrect({ type: 'drag', answer: [1, 0] }, [1, null]), false);
});
