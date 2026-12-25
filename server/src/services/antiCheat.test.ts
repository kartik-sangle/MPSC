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
import {
  buildBatchedSlices,
  GEMINI_MODEL_CHAIN,
  retryMarathiValidationOnce,
} from './geminiService.ts';
import { expandUnlockedLengthsFromPass } from './unlockService.ts';
import { checkPyqSimilarity } from './pyqAntiCopyService.ts';
import { verifyMathReasoningQuestion } from './mathReasoningVerifier.ts';
import {
  isMostlyDevanagariText,
  validateAndVerifyQuestionsWithSecondAi,
  validateMcqStructure,
  type ValidatableMcq,
} from './questionValidator.ts';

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
    assert.deepEqual(expandUnlockedLengthsFromPass(80), [25, 50, 80]);
    assert.deepEqual(expandUnlockedLengthsFromPass(100), [25, 50, 100, 150]);
    assert.deepEqual(expandUnlockedLengthsFromPass(150), [25, 50, 100, 150]);
  });

  it('validates MCQ structure, preserves positional options, and discards 2nd-AI blind mismatches', async () => {
    const validMcq: ValidatableMcq = {
      id: 'v1',
      questionNumber: 1,
      subject: 'Polity',
      topic: 'Fundamental Rights',
      questionType: 'direct_factual',
      question: {
        en: 'Which Article abolishes untouchability in the Constitution of India?',
        mr: 'भारतीय संविधानातील कोणत्या कलमान्वये अस्पृश्यता नष्ट करण्यात आली आहे?',
      },
      options: {
        en: ['Article 15', 'Article 16', 'Article 17', 'Article 18'],
        mr: ['कलम १५', 'कलम १६', 'कलम १७', 'कलम १८'],
      },
      correctOptionIndex: 2,
      explanation: {
        en: 'Article 17 abolishes untouchability and forbids its practice in any form.',
        mr: 'कलम १७ अन्वये अस्पृश्यता नष्ट करण्यात आली असून तिचे आचरण कायद्याने दंडनीय आहे.',
      },
      difficulty: 'easy',
      source: 'Constitution of India — Part III',
    };

    const dupOptMcq: ValidatableMcq = {
      ...validMcq,
      id: 'dup1',
      options: {
        en: ['Article 17', 'Article 17', 'Article 18', 'Article 19'],
        mr: ['कलम १७', 'कलम १७', 'कलम १८', 'कलम १९'],
      },
    };
    assert.equal(validateMcqStructure(validMcq).valid, true);
    assert.equal(validateMcqStructure(dupOptMcq).valid, false);

    const corruptedMarathiMcq: ValidatableMcq = {
      ...validMcq,
      id: 'corrupt1',
      question: {
        ...validMcq.question,
        mr: 'शांततेने व विनाಶಸ್त्र कोणokताही व्यवसाय करण्याचा अधिकार',
      },
    };
    assert.equal(
      validateMcqStructure(corruptedMarathiMcq).valid,
      false,
      'Mixed-script Kannada/embedded Latin token bleed must be rejected'
    );

    const wrongAiMcq: ValidatableMcq = {
      ...validMcq,
      id: 'mismatch1',
      question: {
        en: 'Which Constitutional Article guarantees equality before law?',
        mr: 'कायद्यासमोर समानतेची हमी संविधानाच्या कोणत्या कलमात दिली आहे?',
      },
      options: {
        en: ['Article 12', 'Article 13', 'Article 14', 'Article 15'],
        mr: ['कलम १२', 'कलम १३', 'कलम १४', 'कलम १५'],
      },
      correctOptionIndex: 0, // Intentionally wrong original key; blind solver should solve index 2 and mismatch
    };

    let sawCorrectKeyField = false;
    const verification = await validateAndVerifyQuestionsWithSecondAi({
      candidates: [validMcq, dupOptMcq, wrongAiMcq],
      blindSolverFn: async (blindInput) => {
        if ('correctOptionIndex' in blindInput || 'explanation' in blindInput) {
          sawCorrectKeyField = true;
        }
        if (blindInput.id === 'v1') return { solvedIndex: 2 };
        return { solvedIndex: 2 }; // Differs from wrongAiMcq.correctOptionIndex (0)
      },
    });

    assert.equal(sawCorrectKeyField, false, 'Blind solver must never see answer key or explanation');
    assert.equal(verification.approved.length, 1);
    assert.equal(verification.approved[0].id, 'v1');
    assert.equal(verification.approved[0].verifiedBySecondAi, true);
    assert.equal(verification.discarded.length, 2);

    // Positional option guard test: 'All of the above' must stay anchored at index 3
    const positionalSample: ValidatableMcq = {
      ...validMcq,
      id: 'pos1',
      options: {
        en: ['Statement A', 'Statement B', 'Statement C', 'All of the above'],
        mr: ['विधान अ', 'विधान ब', 'विधान क', 'वरीलपैकी सर्व'],
      },
      correctOptionIndex: 3,
    };
    const [unscrambled] = randomizeQuestionsAndOptions([positionalSample], 42);
    assert.equal(unscrambled.options.en[3], 'All of the above');
    assert.equal(unscrambled.correctOptionIndex, 3);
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

  it('provides >= 280 valid notes/PYQ questions and zero repeats across sequential retakes', () => {
    assert.ok(
      MPSC_NOTES_SEED_BANK.length >= 280,
      `Expected >= 280 MPSC notes questions, got ${MPSC_NOTES_SEED_BANK.length}`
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

  it('enforces official Combine Group B & C Prelims subject order and 100-question blueprint counts', () => {
    for (const trackId of ['group_c', 'group_b'] as const) {
      const track = EXAM_TRACKS[trackId];
      const subjectsInOrder = track.subjects.map((s) => s.subject);
      assert.deepEqual(subjectsInOrder, [
        'History',
        'Geography',
        'Polity',
        'Economics',
        'General Science',
        'Math & Reasoning',
        'Current Affairs',
      ]);
      const counts = allocateSubjectCounts(trackId, 100);
      assert.deepEqual(counts, {
        History: 10,
        Geography: 10,
        Polity: 15,
        Economics: 15,
        'General Science': 15,
        'Math & Reasoning': 20,
        'Current Affairs': 15,
      });
    }
  });

  it('rejects PYQ copies, enforces Marathi option Devanagari script, verifies Maths formulas, and balances A-D answer key', async () => {
    // 1. PYQ similarity guard should reject an actual historical PYQ stem + options from private reference bank
    const pyqCopyCheck = checkPyqSimilarity({
      questionEn: '-------- are precursors of enzymes. a) Zymogens b) Ribosomes c) RNA d) Protein',
      questionMr: '-------- हे विकरांचे पूर्वगामी आहेत. अ) झायमोजेन्स ब) रायबोसोम्स क) RNA ड) प्रथिने',
      optionsEn: ['Only a', 'Only b & c', 'Only a & c', 'Only d'],
      optionsMr: ['फक्त अ', 'फक्त ब आणि क', 'फक्त अ आणि क', 'फक्त ड'],
    });
    assert.equal(pyqCopyCheck.isTooSimilar, true);

    // 2. Language check rejects untranslated English prose inside options.mr
    const badMarathiStruct = validateMcqStructure(
      {
        subject: 'Economics',
        topic: 'Public Finance',
        questionType: 'direct_factual',
        question: {
          en: 'Which deficit subtracts interest payments from fiscal deficit?',
          mr: 'राजकोषीय तुटीतून व्याज देणी वजा केल्यास कोणती तूट मिळते?',
        },
        options: {
          en: ['Primary Deficit', 'Revenue Deficit', 'Monetized Deficit', 'Effective Deficit'],
          mr: [
            'Primary Deficit in fiscal policy framework',
            'महसुली तूट',
            'चलनीकृत तूट',
            'प्रभावी महसुली तूट',
          ],
        },
        correctOptionIndex: 0,
        explanation: {
          en: 'Primary deficit equals fiscal deficit minus interest payments.',
          mr: 'प्राथमिक तूट म्हणजेच राजकोषीय तूट वजा व्याज देणी होय.',
        },
        difficulty: 'easy',
        source: 'Rayat Economics Fact Sheet',
      },
      'mr'
    );
    assert.equal(badMarathiStruct.valid, false);

    // 3. Deterministic Math & Reasoning verifier catches wrong clock angle / SI answers
    const badClock = verifyMathReasoningQuestion({
      id: 'm1',
      questionNumber: 1,
      subject: 'Math & Reasoning',
      topic: 'Clock',
      questionType: 'direct_factual',
      question: {
        en: 'What is the angle between the hour hand and the minute hand of a clock at 4:20?',
        mr: '४:२० वाजता तास व मिनिट काट्यातील कोन किती?',
      },
      options: {
        en: ['0 degrees', '10 degrees', '20 degrees', '30 degrees'],
        mr: ['० अंश', '१० अंश', '२० अंश', '३० अंश'],
      },
      correctOptionIndex: 2, // Wrong! 4:20 angle is 10 degrees (index 1)
      explanation: {
        en: 'Wrongly claims 20 degrees',
        mr: 'चुकीचे उत्तर',
      },
      difficulty: 'medium',
      source: 'Handwritten Maths Notes',
    });
    assert.equal(badClock.applicable, true);
    assert.equal(badClock.verified, false);

    // 4. Randomizer preserves subject section order and balances answer key A-D
    const sample100 = buildFallbackQuestions('group_c', 1, 100, { seed: 555 });
    assert.equal(sample100.length, 100);
    const keyDist = [0, 0, 0, 0];
    for (const q of sample100) {
      keyDist[q.correctOptionIndex] += 1;
    }
    assert.ok(
      keyDist.every((c) => c >= 15 && c <= 35),
      `Expected balanced A-D distribution, got ${keyDist.join(',')}`
    );
    const subjectSeq = sample100.map((q) => q.subject);
    assert.equal(subjectSeq[0], 'History');
    assert.equal(subjectSeq[9], 'History');
    assert.equal(subjectSeq[10], 'Geography');
    assert.equal(subjectSeq[99], 'Current Affairs');
  });

  it('enforces Marathi Devanagari majority check, regenerates once on failure, and discards if still in English', async () => {
    // 1. Mostly-English stem with just 1-2 Marathi words MUST be rejected
    assert.equal(
      isMostlyDevanagariText(
        'Which article of the Constitution empowers the Governor to promulgate ordinances? राज्यशास्त्र',
        'stem_or_exp'
      ),
      false
    );
    // Genuine Marathi stem with allowed standard acronym / proper noun bracket passes
    assert.equal(
      isMostlyDevanagariText(
        'भारतीय रिझर्व्ह बँकेच्या (RBI) चलनविषयक धोरण समितीमध्ये (MPC) किती सदस्य असतात?',
        'stem_or_exp'
      ),
      true
    );
    // Option check rejects English phrases while allowing acronyms & proper nouns
    assert.equal(isMostlyDevanagariText('Both statements A and B are correct', 'option'), false);
    assert.equal(isMostlyDevanagariText('फक्त अ आणि ब बरोबर', 'option'), true);
    assert.equal(isMostlyDevanagariText('RBI', 'option'), true);

    const englishStemInMr: ValidatableMcq = {
      id: 'mr-retry-1',
      questionNumber: 1,
      subject: 'Polity',
      topic: 'Governor',
      questionType: 'direct_factual',
      question: {
        en: 'Under which Article can a Governor promulgate an Ordinance when the Legislature is not in session?',
        mr: 'Under which Article can a Governor promulgate an Ordinance? अनुच्छेद',
      },
      options: {
        en: ['Article 213', 'Article 123', 'Article 356', 'Article 161'],
        mr: ['Article 213 only', 'Article 123 only', 'Article 356 only', 'Article 161 only'],
      },
      correctOptionIndex: 0,
      explanation: {
        en: 'Article 213 empowers the Governor to issue ordinances during recess of state legislature.',
        mr: 'Article 213 gives ordinance power to the Governor.',
      },
      difficulty: 'medium',
      source: 'Articles PDF',
    };

    const stubbornEnglishItem: ValidatableMcq = {
      ...englishStemInMr,
      id: 'mr-retry-2',
      question: {
        en: 'What is the maximum delay a State Legislative Council can cause on a Money Bill?',
        mr: 'What is the maximum delay for a Money Bill? दिवस',
      },
    };

    // Pass 1 rejects both as non-Devanagari Marathi
    const pass1 = await validateAndVerifyQuestionsWithSecondAi({
      candidates: [englishStemInMr, stubbornEnglishItem],
      rejectPyqCopies: false,
      targetLanguage: 'mr',
    });
    assert.equal(pass1.approved.length, 0);
    assert.equal(pass1.discarded.length, 2);

    // 1-time regeneration fixes mr-retry-1, leaves mr-retry-2 in English -> keeps only mr-retry-1!
    const regenResult = await retryMarathiValidationOnce({
      failedCandidates: [englishStemInMr, stubbornEnglishItem],
      excludedStemSet: new Set<string>(),
      rewriteBatchFn: async () =>
        new Map([
          [
            'mr-retry-1',
            {
              questionMr: 'राज्य विधिमंडळाचे अधिवेशन सुरू नसताना राज्यपाल कोणत्या अनुच्छेदान्वये अध्यादेश काढू शकतात?',
              optionsMr: ['अनुच्छेद २१३', 'अनुच्छेद १२३', 'अनुच्छेद ३५६', 'अनुच्छेद १६१'],
              explanationMr: 'संविधानाच्या अनुच्छेद २१३ नुसार राज्यपालांना राज्य विधिमंडळाच्या सुट्टीत अध्यादेश काढण्याचा अधिकार आहे.',
            },
          ],
          [
            'mr-retry-2',
            {
              questionMr: 'Legislative Council can delay a Money Bill for maximum days? दिवस',
              optionsMr: ['14 days only', '30 days only', '60 days only', '90 days only'],
              explanationMr: 'Council has limited powers regarding Money Bills in states.',
            },
          ],
        ]),
    });

    assert.equal(regenResult.recovered.length, 1);
    assert.equal(regenResult.recovered[0].id, 'mr-retry-1');
    assert.equal(regenResult.stillDiscarded.length, 1);
    assert.equal(regenResult.stillDiscarded[0].id, 'mr-retry-2');
  });
});
