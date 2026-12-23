import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  loadPrivateTrainingStylePool,
  retrieveStyleExamples,
  validateStyleGuideConformance,
} from './styleExampleRetriever.js';
import { checkPyqSimilarity } from './pyqAntiCopyService.js';
import { buildStyleGuidePromptBlock } from '../data/styleGuideRules.js';
import { randomizeQuestionsAndOptions } from './questionRandomizer.js';
import type { McqQuestion } from '../types.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '../../..');
const heldOutPath = path.join(projectRoot, 'server', 'data', 'private', 'mpscHeldOutPaperBank.json');

test('retrieveStyleExamples never leaks held-out papers, answer_unknown, or visual diagram items', () => {
  const pool = loadPrivateTrainingStylePool();
  if (pool.length === 0) return; // Safe skip if private folder absent on stateless CI

  for (const item of pool) {
    assert.equal(item.heldOut, false);
    assert.equal(item.answerStatus, 'verified');
    assert.notEqual(item.paperId, 'mpsc_2017_rajya'); // answer_unknown official paper
    assert.notEqual(item.paperId, 'lokseva_2026_gc'); // held-out
    assert.notEqual(item.paperId, 'rayat_2020_t14'); // held-out
    assert.ok(!item.hasVisualDiagram);
  }

  const examples = retrieveStyleExamples({
    subject: 'Polity',
    topics: ['Fundamental Rights', 'Parliament'],
    count: 4,
    seed: 123,
  });
  assert.ok(examples.length >= 3 && examples.length <= 5);
  assert.ok(examples.every((e) => e.subject === 'Polity'));
});

test('checkPyqSimilarity rejects copied stems/options from both training and held-out private papers', () => {
  if (!fs.existsSync(heldOutPath)) return;
  const heldOut = JSON.parse(fs.readFileSync(heldOutPath, 'utf8')) as {
    questions: { question: string; options: string[] }[];
  };
  const sample = heldOut.questions.find((q) => q.question.length >= 40 && q.options.length === 4);
  assert.ok(sample);

  const check = checkPyqSimilarity({
    questionEn: sample.question,
    questionMr: sample.question,
    optionsEn: sample.options,
    optionsMr: sample.options,
  });
  assert.equal(check.isTooSimilar, true);
  assert.ok(check.maxSimilarity >= 0.45);
});

test('validateStyleGuideConformance rejects padded options, placeholders, and missing अ/ब blocks', () => {
  const unbalanced = validateStyleGuideConformance(
    {
      question: {
        en: 'Which article establishes Finance Commission?',
        mr: 'वित्त आयोगाची तरतूद घटनेच्या कोणत्या कलमात आहे?',
      },
      options: {
        en: ['280', '243', '315', 'All detailed provisions under Part XII Chapter I Finance Commission Act 1951'],
        mr: ['कलम 280 नुसार दर पाच वर्षांनी राष्ट्रपतीमार्फत गठीत केला जातो असा हा अत्यंत सविस्तर संवैधानिक विभाग आहे', '243', '315', '324'],
      },
    },
    'mr'
  );
  assert.equal(unbalanced.valid, false);
  assert.ok(unbalanced.reasons.some((r) => /asymmetry/i.test(r)));

  const missingLabels = validateStyleGuideConformance(
    {
      question: {
        en: 'A. First statement. B. Second statement.',
        mr: 'महाराष्ट्रातील नद्यांबाबत योग्य पर्याय निवडा.',
      },
      options: {
        en: ['Only A', 'Only B', 'Both A and B', 'Neither'],
        mr: ['फक्त अ', 'फक्त ब', 'अ व ब दोन्ही', 'यापैकी नाही'],
      },
    },
    'mr'
  );
  assert.equal(missingLabels.valid, false);
  assert.ok(missingLabels.reasons.some((r) => /अ\/ब statements missing/i.test(r)));
});

test('buildStyleGuidePromptBlock includes quantitative subject mix and avoids PYQ terminology', () => {
  const block = buildStyleGuidePromptBlock({
    subjects: ['Polity', 'Economy'],
    targetLanguage: 'mr',
  });
  assert.ok(block.includes('Polity'));
  assert.ok(block.includes('Economy'));
  assert.ok(block.includes('multi_statement_abcd'));
  assert.equal(/\bPYQ\b/i.test(block), false);
});

test('randomizeQuestionsAndOptions balances A/B/C/D answer distribution across 100 questions', () => {
  const sampleQs: McqQuestion[] = Array.from({ length: 100 }, (_, i) => ({
    id: `q-${i + 1}`,
    questionNumber: i + 1,
    subject: 'Polity',
    topic: `Topic ${i + 1}`,
    questionType: 'direct_factual',
    question: { en: `Sample question ${i + 1}?`, mr: `नमुना प्रश्न क्रमांक ${i + 1}?` },
    options: {
      en: ['Alpha', 'Beta', 'Gamma', 'Delta'],
      mr: ['अल्फा', 'बीटा', 'गॅमा', 'डेल्टा'],
    },
    correctOptionIndex: 0, // biased all to A before balancing
    explanation: { en: 'Explanation', mr: 'स्पष्टीकरण' },
    source: 'Syllabus Notes',
  }));

  const balanced = randomizeQuestionsAndOptions(sampleQs, 98765, { balanceAnswerKey: true });
  const counts = [0, 0, 0, 0];
  for (const q of balanced) counts[q.correctOptionIndex]++;
  assert.deepEqual(counts, [25, 25, 25, 25]);
});
