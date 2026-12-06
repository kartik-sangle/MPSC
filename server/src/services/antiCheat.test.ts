import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ALLOWED_PHONES,
  getDefaultDisplayName,
  isPhoneWhitelisted,
  verifyFixedCredential,
} from '../config/whitelist.ts';
import { normalizeIndianPhone, normalizePhone } from './otpService.ts';
import { convertPlaceholdersToPg, isPostgresUrl } from '../db/database.ts';
import { randomizeQuestionsAndOptions } from './questionRandomizer.ts';
import { buildFallbackQuestions } from '../data/fallbackQuestions.ts';
import { MPSC_NOTES_SEED_BANK } from '../data/mpscNotesQuestions.ts';
import { customTrickRowToCard, parseRawPdfTextToTrickCards } from './pdfTrickParser.ts';
import { allocateSubjectCounts, EXAM_TRACKS } from '../data/syllabusKnowledgeBase.ts';
import { buildBatchedSlices, GEMINI_MODEL_CHAIN } from './geminiService.ts';
import { expandUnlockedLengthsFromPass } from './unlockService.ts';

describe('2-User Whitelist & Anti-Cheat Unique Question Sets', () => {
  it('normalizes and enforces the strict 2-user mobile whitelist', () => {
    assert.deepEqual(ALLOWED_PHONES, ['+917350170707', '+918767839834']);

    for (const raw of ['7350170707', '+917350170707', '+91 7350170707', '07350170707']) {
      const norm = normalizeIndianPhone(raw);
      assert.equal(norm, '+917350170707');
      assert.equal(isPhoneWhitelisted(norm!), true);
    }

    for (const raw of ['8767839834', '+918767839834', '+91 8767839834']) {
      const norm = normalizeIndianPhone(raw);
      assert.equal(norm, '+918767839834');
      assert.equal(isPhoneWhitelisted(norm!), true);
    }

    const thirdUser = normalizeIndianPhone('+91 9999999999');
    assert.equal(thirdUser, '+919999999999');
    assert.equal(isPhoneWhitelisted(thirdUser!), false);
  });

  it('enforces distinct fixed passwords for the 2 whitelisted mobile numbers', () => {
    assert.equal(verifyFixedCredential('+917350170707', 'Kartik*#@1290'), true);
    assert.equal(verifyFixedCredential('+918767839834', 'Yash*#@1290'), true);

    // Reject wrong or cross-user passwords
    assert.equal(verifyFixedCredential('+917350170707', 'Yash*#@1290'), false);
    assert.equal(verifyFixedCredential('+918767839834', 'Kartik*#@1290'), false);
    assert.equal(verifyFixedCredential('+917350170707', 'wrongpass'), false);
    assert.equal(verifyFixedCredential('+919999999999', 'Kartik*#@1290'), false);

    assert.equal(getDefaultDisplayName('+917350170707'), 'Kartik Sangle');
    assert.equal(getDefaultDisplayName('+918767839834'), 'Yash Gangurde');
  });

  it('preserves exact correctOptionIndex semantics when shuffling questions and options', () => {
    const sample = buildFallbackQuestions('group_c', 1, 25, { seed: 101 });
    const correctTextsBefore = new Map(
      sample.map((q) => [q.question.en, q.options.en[q.correctOptionIndex]])
    );

    const shuffled = randomizeQuestionsAndOptions(sample, 9999);
    assert.equal(shuffled.length, 25);

    for (let i = 0; i < shuffled.length; i++) {
      const q = shuffled[i];
      assert.equal(q.questionNumber, i + 1);
      assert.equal(q.options.en[q.correctOptionIndex], correctTextsBefore.get(q.question.en));
    }
  });

  it('produces completely disjoint Group C Prelims Mock 1 (25 Qs) sets for User A and User B', () => {
    const setA = buildFallbackQuestions('group_c', 1, 25, { seed: 1001 });
    const excludedStems = new Set(setA.map((q) => q.question.en.trim()));
    const setB = buildFallbackQuestions('group_c', 1, 25, {
      excludedStems,
      seed: 2002,
    });

    assert.equal(setA.length, 25);
    assert.equal(setB.length, 25);

    const overlap = setB.filter((q) => excludedStems.has(q.question.en.trim()));
    assert.equal(overlap.length, 0, `Expected 0 overlapping questions, found ${overlap.length}`);
  });

  it('batches Gemini generation into 1 call (25/50 Qs) or 2 calls (100 Qs) and uses fallback model chain', () => {
    assert.deepEqual([...GEMINI_MODEL_CHAIN], [
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-3.5-flash-lite',
      'gemini-4-hydrogen',
    ]);

    const track = EXAM_TRACKS.group_c;
    const batches25 = buildBatchedSlices(track.subjects, allocateSubjectCounts('group_c', 25), 50);
    assert.equal(batches25.length, 1);
    assert.equal(batches25[0].reduce((s, i) => s + i.count, 0), 25);

    const batches50 = buildBatchedSlices(track.subjects, allocateSubjectCounts('group_c', 50), 50);
    assert.equal(batches50.length, 1);
    assert.equal(batches50[0].reduce((s, i) => s + i.count, 0), 50);

    const batches100 = buildBatchedSlices(track.subjects, allocateSubjectCounts('group_c', 100), 50);
    assert.equal(batches100.length, 2);
    assert.equal(batches100[0].reduce((s, i) => s + i.count, 0), 50);
    assert.equal(batches100[1].reduce((s, i) => s + i.count, 0), 50);
  });

  it('unlocks length-synced progression (25 -> 25, 50 -> 50, 100 -> all)', () => {
    assert.deepEqual(expandUnlockedLengthsFromPass(25), [25]);
    assert.deepEqual(expandUnlockedLengthsFromPass(50), [50]);
    assert.deepEqual(expandUnlockedLengthsFromPass(100), [25, 50, 100, 150]);
    assert.deepEqual(expandUnlockedLengthsFromPass(150), [25, 50, 100, 150]);
  });

  it('strictly normalizes dashed/spaced/0-prefixed/+91 phone formats and converts PG placeholders', () => {
    for (const raw of ['73501-70707', ' 073501 70707 ', '+91 73501-70707', '00917350170707']) {
      assert.equal(normalizePhone(raw), '+917350170707');
    }
    assert.equal(normalizePhone('1234567890'), null);
    assert.equal(normalizePhone('73501707'), null);

    assert.equal(isPostgresUrl('postgresql://user:pass@host/db'), true);
    assert.equal(isPostgresUrl('postgres://user:pass@host/db'), true);
    assert.equal(isPostgresUrl('file:./data/mpsc.db'), false);

    assert.equal(
      convertPlaceholdersToPg("SELECT * FROM users WHERE phone = ? AND note != '?' AND id = ?"),
      "SELECT * FROM users WHERE phone = $1 AND note != '?' AND id = $2"
    );
  });

  it('provides >= 300 valid notes/PYQ questions and zero repeats across sequential retakes', () => {
    assert.ok(
      MPSC_NOTES_SEED_BANK.length >= 300,
      `Expected >= 300 MPSC notes questions, got ${MPSC_NOTES_SEED_BANK.length}`
    );

    for (const q of MPSC_NOTES_SEED_BANK) {
      assert.ok(q.question.en.trim().length > 10 && q.question.mr.trim().length > 10);
      assert.equal(q.options.en.length, 4);
      assert.equal(q.options.mr.length, 4);
      assert.ok([0, 1, 2, 3].includes(q.correctOptionIndex));
    }

    const attempt1 = buildFallbackQuestions('group_c', 1, 25, { seed: 41001 });
    const seen = new Set(attempt1.map((q) => q.question.en.trim()));
    assert.equal(seen.size, 25);

    const retake1 = buildFallbackQuestions('group_c', 1, 25, {
      excludedStems: seen,
      seed: 42002,
    });
    const overlap1 = retake1.filter((q) => seen.has(q.question.en.trim()));
    assert.equal(overlap1.length, 0, `Expected 0 repeats on retake 1, found ${overlap1.length}`);

    for (const q of retake1) {
      seen.add(q.question.en.trim());
    }

    const retake2 = buildFallbackQuestions('group_c', 1, 25, {
      excludedStems: seen,
      seed: 43003,
    });
    const overlap2 = retake2.filter((q) => seen.has(q.question.en.trim()));
    assert.equal(overlap2.length, 0, `Expected 0 repeats on retake 2, found ${overlap2.length}`);
  });

  it('extracts structured bilingual trick cards from raw MPSC PDF text and maps custom_tricks rows', () => {
    const samplePdfText = `
१. जिल्हा निर्मिती ट्रिक (महाराष्ट्र भूगोल)
"सि-जा-ला-ग, मु-वा-नं, हि-गो-पा"
सिंधुदुर्ग व जालना (१९८१), लातूर व गडचिरोली (१९८२), मुंबई उपनगर (१९९०), वाशिम व नंदुरबार (१९९८), हिंगोली व गोंदिया (१९९९), पालघर (२०१४).

२. राज्यशास्त्र घटनादुरुस्ती ट्रिक
४२ वी घटनादुरुस्ती (१९७६): 4 + 2 = 6 -> मिनि राज्यघटना; समाजवाद, धर्मनिरपेक्ष, एकात्मता.
MCQ ट्रॅप: ४४ वी घटनादुरुस्ती (१९७८) मालमत्तेचा हक्क कलम ३००A मध्ये कायदेशीर हक्क केला.
`;
    const drafts = parseRawPdfTextToTrickCards(samplePdfText, 'all');
    assert.ok(drafts.length >= 2);
    assert.equal(drafts[0].subject, 'Geography');
    assert.ok(drafts[0].trick_mr.includes('सि-जा-ला-ग'));
    assert.equal(drafts[1].subject, 'Polity');

    const card = customTrickRowToCard({ id: 7, ...drafts[0] });
    assert.equal(card.id, 'ct-7');
    assert.equal(card.subjectId, 'geography');
    assert.equal(card.source, 'pdf_import');
  });
});
