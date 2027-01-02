import test from 'node:test';
import assert from 'node:assert/strict';
import { topics, LEVELS, levelOf, upgrade } from '../practice/index.js';
import { isCorrect, isQuestion } from '../score.js';
import exam1 from '../exams/exam1.js';
import exam2 from '../exams/exam2.js';
import exam3 from '../exams/exam3.js';
import exam4 from '../exams/exam4.js';
import exam5 from '../exams/exam5.js';
import exam6 from '../exams/exam6.js';
import exam7 from '../exams/exam7.js';
import exam8 from '../exams/exam8.js';
import exam9 from '../exams/exam9.js';

const exams = [exam1, exam2, exam3, exam4, exam5, exam6, exam7, exam8, exam9];
const all = topics.flatMap((t) => t.questions.map((q, i) => ({ q, where: `${t.id} ${i + 1}` })));
const bare = (c) => c.replace(/<span>.<\/span>$/, '');
const identity = (q) => q.html + (q.choices ?? q.tiles).map(bare).sort().join();

test('each exam topic has a practice set of 100 questions in three levels', () => {
  assert.deepEqual(topics.map((t) => t.title), exam1.sections.map((s) => s.title));
  for (const t of topics) {
    assert.equal(t.questions.length, 100, t.id);
    assert.equal(t.questions.length, LEVELS.at(-1).to, t.id);
  }
  assert.deepEqual(LEVELS.map((l) => l.to - l.from), [30, 40, 30]);
  assert.deepEqual([0, 29, 30, 69, 70, 99, 100].map(levelOf), [0, 0, 1, 1, 2, 2, 2]);
});

test('every practice question has a valid answer, four distinct options and an explanation', () => {
  for (const { q, where } of all) {
    assert.ok(isQuestion(q), where);
    assert.ok(q.explain, where);
    assert.ok(isCorrect(q, q.type === 'text' ? String(q.answer) : q.answer), where);
    if (q.type === 'choice') {
      assert.equal(q.choices.length, 4, where);
      assert.equal(new Set(q.choices.map(bare)).size, 4, `duplicate options: ${where}`);
    }
  }
});

test('computed checks agree with the marked practice answers', () => {
  for (const { q, where } of all) if (q.verify) assert.ok(q.verify(), where);
});

test('series, logic, math and shape answers are all checked by code', () => {
  const byHand = new Set(['logic 19', 'logic 44', 'logic 89']); // family relations
  for (const { q, where } of all) if (/^(series|logic|math|shapes)/.test(where) && !byHand.has(where)) assert.ok(q.verify, where);
});

test('practice questions are not repeated, or copied from the exams', () => {
  const seen = new Set(exams.flatMap((e) => e.sections.flatMap((s) => s.pages.map((q) => (q.choices || q.tiles ? identity(q) : q.html)))));
  for (const { q, where } of all) {
    const id = q.choices || q.tiles ? identity(q) : q.html;
    assert.ok(!seen.has(id), where);
    seen.add(id);
  }
});

test('invented words and analogy pairs are new', () => {
  const word = (q) => q.html.match(/המילה <strong>"([^"]+)"/)?.[1];
  const used = new Set(exams.flatMap((e) => e.sections[0].pages.map(word)).filter(Boolean));
  for (const q of topics[0].questions) if (word(q)) {
    assert.ok(!used.has(word(q)), word(q));
    used.add(word(q));
  }
  const pair = (q) => q.html.match(/<strong>([^<]+)<\/strong>/)[1];
  const pairs = new Set(exams.flatMap((e) => e.sections[2].pages.flatMap((q) => [pair(q), q.choices[q.answer]])));
  for (const q of topics[2].questions) for (const p of [pair(q), q.choices[q.answer]]) {
    assert.ok(!pairs.has(p), p);
    pairs.add(p);
  }
});

test('no two options are the same picture, even when drawn differently', () => {
  const look = (c) => bare(c).replace(/rotate\((-?\d+) 40 40\)/g, (_, a) => `rotate(${((a % 360) + 360) % 360} 40 40)`)
    .replace(/<g transform="rotate\(0 40 40\)">(.*?)<\/g>/g, '$1');
  const exam = exams.flatMap((e) => e.sections.flatMap((s) => s.pages.map((q) => ({ q, where: e.id }))));
  for (const { q, where } of [...exam, ...all]) if (q.visual) assert.equal(new Set(q.choices.map(look)).size, 4, `${where} ${q.html.slice(0, 80)}`);
});

test('progress saved before the sets grew lands on the same questions', () => {
  const v1 = { index: 60, answers: { 0: 1, 19: 2, 20: 3, 39: 0, 40: 1, 59: '7' }, checked: { 20: true } };
  assert.deepEqual(upgrade(v1, 1), { index: 100, answers: { 0: 1, 19: 2, 30: 3, 49: 0, 70: 1, 89: '7' }, checked: { 30: true } });
  const v2 = { index: 90, answers: { 0: 1, 59: 2, 60: 3, 89: '7' }, checked: { 59: true, 60: true } };
  assert.deepEqual(upgrade(v2, 2), { index: 100, answers: { 0: 1, 59: 2, 70: 3, 99: '7' }, checked: { 59: true, 70: true } });
});
