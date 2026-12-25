import test from 'node:test';
import assert from 'node:assert/strict';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateCustomTopicQuestionsWithGemini, hasAnyAiProviderKey, resolveGeminiApiKey } from './geminiService.js';
import { validateMcqStructure } from './questionValidator.js';
import { isMostlyDevanagariText, isStrictMarathiQuestion } from '../data/marathiScriptCheck.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

test('strict Marathi check rejects English organism, disease, organ, and process leaks in General Science', () => {
  assert.equal(isMostlyDevanagariText('मानवी मुत्रपिंडाची (Kidney) रचनात्मक एकक कोणती?', 'stem_or_exp'), false);
  assert.equal(isMostlyDevanagariText('ऑक्सिन (Auxin)', 'option'), false);
  assert.equal(isMostlyDevanagariText('Liver', 'option'), false);
  assert.equal(isMostlyDevanagariText('-------- हे विकраўंचे (enzymes) पूर्वगामी आहेत. (Rajyaseva-2023)', 'stem_or_exp'), false);
  assert.equal(isMostlyDevanagariText('मेंडेलीव्हची आवर्तसारणी अणुभारावर (Atomic Mass) आधारित होती.', 'stem_or_exp'), false);
  assert.equal(isMostlyDevanagariText('खालील विधाने विचारთ में घ्या:', 'stem_or_exp'), false);
  assert.equal(isMostlyDevanagariText('ऑक्टोपसच्या रक्तात हीमोसायनिन (Haemocyanin) असते.', 'stem_or_exp'), false);
  assert.equal(isMostlyDevanagariText('श्वेतपेशींमध्ये (WBCs) केंद्रक असते.', 'stem_or_exp'), false);
  assert.equal(isMostlyDevanagariText('टिक्का (Tikka) रोग', 'option'), false);
  assert.equal(isMostlyDevanagariText('सूक्ष्मपोषक (Micronutrients)', 'option'), false);
  assert.equal(isMostlyDevanagariText('अरीय सममिती (Radial Symmetry)', 'option'), false);

  // Must permit genuine chemical formulas, SI units, numbers, and abbreviations
  assert.equal(
    isMostlyDevanagariText(
      'मानवी रक्ताचे सामान्य pH मूल्य किती असते आणि DNA मध्ये कोणती शर्करा असते?',
      'stem_or_exp'
    ),
    true
  );
  assert.equal(isMostlyDevanagariText('विधान (I) आणि विधान (II) बरोबर आहेत.', 'stem_or_exp'), true);
  assert.equal(isMostlyDevanagariText('CaCO3 आणि CO2', 'option'), true);
  assert.equal(isMostlyDevanagariText('९.८ m/s', 'option'), true);
  assert.equal(isMostlyDevanagariText('जीवनसत्त्व अ व ड', 'option'), true);
});

test(
  'generates 50 General Science questions in Marathi mode with 100% strict Devanagari compliance',
  { timeout: 300_000 },
  async () => {
    const { apiKey } = resolveGeminiApiKey();
    assert.ok(
      hasAnyAiProviderKey(apiKey ?? undefined),
      'AI API key is required to run live 50-question General Science Marathi generation test.'
    );

    const collected: any[] = [];
    const seenStems = new Set<string>();
    const batches: { topics: string[]; count: number; seed: number }[] = [
      {
        topics: ['Zoology (Human Physiology, Genetics, Evolution & Animal Classification)', 'Botany (Plant Classification, Morphology, Physiology & Diseases)'],
        count: 10,
        seed: 202601,
      },
      {
        topics: ['Physics (Optics, Sound, Electricity, Heat, Motion & Nuclear Energy)', 'Chemistry (Atomic Structure, Periodic Table, Acids-Bases, Metals & Carbon Compounds)'],
        count: 10,
        seed: 202602,
      },
    ];

    let attempts = 0;
    while (collected.length < 50 && attempts < 10) {
      const b = batches[attempts % batches.length];
      const need = 50 - collected.length;
      const res = await generateCustomTopicQuestionsWithGemini({
        apiKey: apiKey ?? undefined,
        trackId: 'group_c',
        subject: 'General Science',
        topic: b.topics.join(', '),
        topics: b.topics,
        difficulty: 'mixed',
        count: Math.min(12, need + 2),
        language: 'mr',
        excludedStems: seenStems,
        seed: b.seed + attempts * 97,
      });
      for (const q of res.approved) {
        const stemKey = q.question.en.trim().toLowerCase();
        if (seenStems.has(stemKey)) continue;
        seenStems.add(stemKey);
        collected.push(q);
        if (collected.length >= 50) break;
      }
      attempts++;
    }

    assert.equal(collected.length, 50, `Expected 50 approved Marathi science questions, got ${collected.length}`);

    const failures: string[] = [];
    for (let i = 0; i < collected.length; i++) {
      const q = collected[i];
      const v = validateMcqStructure(q, 'mr');
      const strict = isStrictMarathiQuestion(q);
      if (!v.valid || !strict) {
        failures.push(`#${i + 1}: ${v.reasons.join('; ')} | stem=${q.question.mr.slice(0, 60)}`);
      }
    }
    assert.deepEqual(failures, [], `Found Marathi failures:\n${failures.join('\n')}`);
  }
);
