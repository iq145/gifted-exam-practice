import test from 'node:test';
import assert from 'node:assert/strict';
import pack from '../questions.js';
import { isCorrect, isQuestion } from '../score.js';

const questions = pack.sections.flatMap((s) => s.pages).filter(isQuestion);

test('every question has a valid answer and an explanation', () => {
  for (const q of questions) {
    assert.ok(q.explain, q.html);
    assert.ok(isCorrect(q, q.answer !== undefined && q.type === 'text' ? String(q.answer) : q.answer), q.html);
    if (q.type === 'choice') {
      assert.ok(q.answer >= 0 && q.answer < q.choices.length, q.html);
      const texts = q.choices.map((c) => c.replace(/<span>.<\/span>$/, ''));
      assert.equal(new Set(texts).size, texts.length, `duplicate choices: ${q.html}`);
    }
    if (q.type === 'drag') assert.deepEqual([...q.answer].sort(), q.tiles.map((_, i) => i));
  }
});

test('unanswered and wrong answers score nothing', () => {
  for (const q of questions) assert.equal(isCorrect(q, undefined), false);
  assert.equal(isCorrect({ type: 'text', answer: '7' }, '8'), false);
  assert.equal(isCorrect({ type: 'drag', answer: [1, 0] }, [1, null]), false);
});
