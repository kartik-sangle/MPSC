import test from 'node:test';
import assert from 'node:assert/strict';
import { LOKSEVA_PRACTICE_PAPERS } from '../../../client/src/data/loksevaPracticePapers.js';
import { evaluateAttempt } from './scoringEngine.js';
import { retrieveStyleExamples } from './styleExampleRetriever.js';
import { buildFallbackQuestionsFromCounts } from '../data/fallbackQuestionsCore.js';

test('Lokseva Comprehensive Test 1 contains all 100 bilingual questions in fixed 1..100 order without missing options', () => {
  assert.ok(LOKSEVA_PRACTICE_PAPERS.length >= 1);
  const paper = LOKSEVA_PRACTICE_PAPERS[0];
  assert.equal(paper.paperId, 'lokseva_comprehensive_test_1');
  assert.equal(paper.questionCount, 100);
  assert.equal(paper.maxMarks, 100);
  assert.equal(paper.durationMinutes, 60);
  assert.equal(paper.negativeMarksPerIncorrect, 0.25);
  assert.equal(paper.questions.length, 100);

  for (let i = 0; i < 100; i++) {
    const q = paper.questions[i];
    assert.equal(q.questionNumber, i + 1, `Question index ${i} should have questionNumber ${i + 1}`);
    assert.ok(q.question.mr.trim().length >= 8, `Q${i + 1} missing Marathi stem`);
    assert.ok(q.question.en.trim().length >= 8, `Q${i + 1} missing English stem`);
    assert.equal(q.options.mr.length, 4, `Q${i + 1} must have 4 Marathi options`);
    assert.equal(q.options.en.length, 4, `Q${i + 1} must have 4 English options`);
    assert.ok(q.options.mr.every((o) => o.trim().length >= 1), `Q${i + 1} blank Marathi option`);
    assert.ok(q.options.en.every((o) => o.trim().length >= 1), `Q${i + 1} blank English option`);
    assert.ok(q.correctOptionIndex >= 0 && q.correctOptionIndex <= 3);
  }
});

test('Lokseva questions never appear in AI generator style examples or generated fallback pools', () => {
  const loksevaIds = new Set(LOKSEVA_PRACTICE_PAPERS[0].questions.map((q) => q.id));
  const loksevaStems = new Set(
    LOKSEVA_PRACTICE_PAPERS[0].questions.map((q) => q.question.mr.trim().slice(0, 60))
  );

  for (const subj of ['History', 'Geography', 'Polity', 'Economics', 'General Science', 'Current Affairs']) {
    const styleEx = retrieveStyleExamples({ subject: subj, count: 5, seed: 42 });
    for (const ex of styleEx) {
      assert.notEqual(ex.paperId, 'lokseva_2026_gc');
      assert.notEqual(ex.paperId, 'lokseva_comprehensive_test_1');
    }
  }

  const fb = buildFallbackQuestionsFromCounts(
    'group_c',
    1,
    {
      History: 10,
      Geography: 10,
      Polity: 15,
      Economics: 15,
      'General Science': 15,
      'Math & Reasoning': 20,
      'Current Affairs': 15,
    },
    { seed: 2026, language: 'mr' }
  );
  for (const q of fb) {
    assert.equal(loksevaIds.has(q.id), false);
    assert.equal(loksevaStems.has(q.question.mr.trim().slice(0, 60)), false);
  }
});

test('Lokseva negative marking score maths evaluates +1.00 / -0.25 accurately across 100 Qs', () => {
  const paper = LOKSEVA_PRACTICE_PAPERS[0];
  const answers: Record<string, number | null> = {};
  paper.questions.forEach((q, idx) => {
    if (idx < 60) answers[q.id] = q.correctOptionIndex; // +60
    else if (idx < 80) answers[q.id] = (q.correctOptionIndex + 1) % 4; // -5.00
    else answers[q.id] = null; // 0
  });
  const score = evaluateAttempt('group_c', paper.questions, answers);
  assert.equal(score.totalCorrect, 60);
  assert.equal(score.totalIncorrect, 20);
  assert.equal(score.totalUnattempted, 20);
  assert.equal(score.finalScore, 55);
  assert.equal(score.scorePercentage, 55);
  assert.equal(score.accuracyPercentage, 75);
});
