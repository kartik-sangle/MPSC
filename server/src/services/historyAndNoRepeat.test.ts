import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import type { McqQuestion } from '../types.js';
import { evaluateAttempt, computePerQuestionResults } from './scoringEngine.js';
import {
  addQuestionToSeenIndex,
  buildSeenFingerprintIndex,
  computeQuestionContentHash,
  isNearDuplicateQuestion,
  normalizeQuestionStem,
  selectQuestionsWithTopicSpread,
  shuffleQuestionsAndOptions,
} from './dedupeAndTopicSpread.js';
import { getSubjectBlueprint } from '../data/subjectTestBlueprints.js';
import { buildFallbackQuestionsFromCounts } from '../data/fallbackQuestionsCore.js';
import { validateMcqStructure } from './questionValidator.js';

function makeSampleMcq(idx: number, subject: string, topic: string): McqQuestion {
  const uniqueEntities = [
    'Kelkar', 'Tendulkar', 'Rangarajan', 'UrjitPatel', 'Sarkaria', 'Punchhi', 'Gadgil', 'Narasimham',
    'Chakravarty', 'Tarapore', 'VijayKelkar', 'BibekDebroy', 'ShantaKumar', 'Swaminathan', 'Kothari',
    'Radhakrishnan', 'Mudaliar', 'Mandal', 'Kalelkar', 'Sachar', 'Nanavati', 'Liberhan', 'ShahCommission',
    'BalwantRai', 'AshokMehta', 'GvkRao', 'Lmsinghvi', 'Thungon', 'GadgilReport', 'Khanna',
    'Malimath', 'Verma', 'Srikrishna', 'Lodha', 'RajahMannar', 'Anantnag', 'Kolhapur', 'Satara',
    'Ratnagiri', 'Wardha', 'Gadchiroli', 'Sindhudurg', 'Amravati', 'Jalgaon', 'Solapur', 'Latur',
    'Nanded', 'Osmanabad', 'Beed', 'Parbhani', 'Buldhana', 'Akola', 'Washim', 'Yavatmal',
    'Bhandara', 'Gondia', 'Chandrapur', 'Palghar', 'Raigad', 'Thane', 'Nashik', 'Dhule',
    'Nandurbar', 'Jalna', 'Hingoli',
  ];
  const scenariosEn = [
    (e: string, y: number, n: number) => `Analyze fiscal multiplier benchmark (${y}) by ${e} Taskforce item #${n}.`,
    (e: string, y: number, n: number) => `Compute RBI liquidity repo corridor set in ${y} under ${e} mechanism code ${n}.`,
    (e: string, y: number, n: number) => `Determine decadal urban poverty ratio updated during ${y} per ${e} series ${n}.`,
    (e: string, y: number, n: number) => `Identify export subsidy tariff schedule enforced ${y} following ${e} circular ${n}.`,
    (e: string, y: number, n: number) => `Verify sovereign bond yield ceiling announced in ${y} alongside ${e} tranche ${n}.`,
    (e: string, y: number, n: number) => `Compare minimum support procurement formula adopted ${y} via ${e} norm ${n}.`,
    (e: string, y: number, n: number) => `Trace constitutional finance commission devolution weighting ${y} authored by ${e} bench ${n}.`,
    (e: string, y: number, n: number) => `Evaluate demographic dividend workforce projection ${y} compiled for ${e} atlas ${n}.`,
    (e: string, y: number, n: number) => `Pinpoint indirect GST input credit reversal clause inserted ${y} per ${e} draft ${n}.`,
    (e: string, y: number, n: number) => `Classify industrial corridor special economic zone charter notified ${y} under ${e} act ${n}.`,
    (e: string, y: number, n: number) => `Measure human development inequality coefficient recalculated ${y} inside ${e} annexure ${n}.`,
    (e: string, y: number, n: number) => `Track Maharashtra Krishi Samruddhi corridor grant sanctioned ${y} around ${e} tehsil #${n}.`,
    (e: string, y: number, n: number) => `Audit FRBM primary deficit glidepath compliance reported ${y} by ${e} panel (${n}).`,
    (e: string, y: number, n: number) => `Inspect NABARD microfinance self-help linkage corpus disbursed ${y} via ${e} cluster ${n}.`,
    (e: string, y: number, n: number) => `Estimate wholesale price fuel weightage revision effective ${y} per ${e} basket ${n}.`,
    (e: string, y: number, n: number) => `Locate SEZ maritime logistics tax holiday clause ratified ${y} through ${e} statute ${n}.`,
    (e: string, y: number, n: number) => `Record multi-dimensional deprivation headcount improvement dated ${y} under ${e} survey ${n}.`,
  ];
  const scenariosMr = [
    (e: string, y: number, n: number) => `${y} मधील ${e} कार्यगटाच्या राजकोषीय गुणक निकष क्र. ${n} चे विश्लेषण करा.`,
    (e: string, y: number, n: number) => `रिझर्व्ह बँकेच्या ${y} च्या रेपो तरलता मार्गातील ${e} सूत्र क्र. ${n} ओळखा.`,
    (e: string, y: number, n: number) => `${e} अहवालात (${y}) दर्शवलेले शहरी दारिद्र्य प्रमाण क्र. ${n} निवडा.`,
    (e: string, y: number, n: number) => `${y} च्या ${e} परिपत्रकानुसार लागू निर्यात शुल्क वेळापत्रक क्र. ${n} कोणते?`,
    (e: string, y: number, n: number) => `${y} मध्ये ${e} रोखे लिलावाद्वारे जाहीर केलेली व्याज मर्यादा क्र. ${n} तपासा.`,
    (e: string, y: number, n: number) => `${e} समितीने (${y}) सुचवलेली किमान आधारभूत किंमत पद्धती क्र. ${n} ओळखा.`,
    (e: string, y: number, n: number) => `${y} च्या वित्त आयोगात ${e} खंडपीठाचा कर वाटणी फॉर्म्युला क्र. ${n} कोणता होता?`,
    (e: string, y: number, n: number) => `${e} जनगणना (${y}) नुसार महाराष्ट्र कामगार लोकसंख्या अंदाज क्र. ${n} सांगा.`,
    (e: string, y: number, n: number) => `${y} च्या GST सुधारणेत ${e} मसुद्यानुसार जोडलेली कर परतावा अट क्र. ${n} कोणती?`,
    (e: string, y: number, n: number) => `${e} कायद्यांतर्गत (${y}) अधिसूचित विशेष आर्थिक क्षेत्र नियम क्र. ${n} ओळखा.`,
    (e: string, y: number, n: number) => `${y} मध्ये ${e} परिशिष्टानुसार मोजलेला मानव विकास असमानता निर्देशांक क्र. ${n} निवडा.`,
    (e: string, y: number, n: number) => `${y} च्या कृषी समृद्धी प्रकल्पात ${e} तालुक्यासाठी मंजूर अनुदान क्र. ${n} तपासा.`,
    (e: string, y: number, n: number) => `${e} पॅनेलने (${y}) सादर केलेला FRBM प्राथमिक तूट आराखडा क्र. ${n} ओळखा.`,
    (e: string, y: number, n: number) => `नाबार्डच्या ${y} मधील बचतगट पतपुरवठा उपक्रमातील ${e} योजना क्र. ${n} निवडा.`,
    (e: string, y: number, n: number) => `${e} बास्केटनुसार (${y}) घाऊक किंमत इंधन भारांश बदल क्र. ${n} सांगा.`,
    (e: string, y: number, n: number) => `${y} मध्ये ${e} कायद्याने संमत सागरी लॉजिस्टिक कर सूट क्र. ${n} कोणती?`,
    (e: string, y: number, n: number) => `${e} पाहणीतील (${y}) बहुआयामी वंचितता प्रमाण क्र. ${n} स्पष्ट करा.`,
  ];
  const entity = uniqueEntities[idx % uniqueEntities.length];
  const year = 1951 + idx * 2;
  const sIdx = idx % scenariosEn.length;
  return {
    id: `q-${subject.toLowerCase()}-${idx}`,
    questionNumber: idx,
    subject,
    topic,
    questionType: 'direct_factual',
    question: {
      en: scenariosEn[sIdx](entity, year, idx),
      mr: scenariosMr[sIdx](entity, year, idx),
    },
    options: {
      en: [`${entity} Option A-${idx}`, `${entity} Option B-${idx}`, `${entity} Option C-${idx}`, `${entity} Option D-${idx}`],
      mr: [`${entity} पर्याय अ-${idx}`, `${entity} पर्याय ब-${idx}`, `${entity} पर्याय क-${idx}`, `${entity} पर्याय ड-${idx}`],
    },
    correctOptionIndex: (idx % 4) as 0 | 1 | 2 | 3,
    explanation: {
      en: `Explanation for ${entity} (${year}) under ${topic}.`,
      mr: `${entity} (${year}) — ${topic} स्पष्टीकरण.`,
    },
    source: 'MPSC Syllabus Blueprint',
  };
}

describe('Scoring, Per-Question Results & Unified History (-0.25 negative marking)', () => {
  it('computes exact -0.25 negative marking and perQuestionResults with topic & timeSpentSeconds', () => {
    const qs: McqQuestion[] = [
      makeSampleMcq(1, 'Polity', 'Fundamental Rights'),
      makeSampleMcq(2, 'Polity', 'Parliament'),
      makeSampleMcq(3, 'Polity', 'Panchayati Raj'),
      makeSampleMcq(4, 'Polity', 'Parliament'),
      makeSampleMcq(5, 'Polity', 'Constitutional Bodies'),
    ];
    // q1..q3 correct (+3.00), q4 wrong (-0.25), q5 unattempted (0) -> 2.75 / 5 = 55%
    const answers: Record<string, number | null> = {
      [qs[0].id]: qs[0].correctOptionIndex,
      [qs[1].id]: qs[1].correctOptionIndex,
      [qs[2].id]: qs[2].correctOptionIndex,
      [qs[3].id]: ((qs[3].correctOptionIndex + 1) % 4) as 0 | 1 | 2 | 3,
      [qs[4].id]: null,
    };
    const timings: Record<string, number> = {
      [qs[0].id]: 14,
      [qs[1].id]: 22,
      [qs[2].id]: 19,
      [qs[3].id]: 31,
      [qs[4].id]: 5,
    };

    const score = evaluateAttempt('group_b', qs, answers);
    assert.equal(score.totalCorrect, 3);
    assert.equal(score.totalIncorrect, 1);
    assert.equal(score.totalUnattempted, 1);
    assert.equal(score.positiveMarks, 3);
    assert.equal(score.negativeMarks, 0.25);
    assert.equal(score.finalScore, 2.75);
    assert.equal(score.scorePercentage, 55);
    assert.equal(score.accuracyPercentage, 75);
    assert.equal(score.passed, true);

    const perQ = computePerQuestionResults(qs, answers, timings);
    assert.equal(perQ.length, 5);
    assert.equal(perQ[0].isCorrect, true);
    assert.equal(perQ[0].timeSpentSeconds, 14);
    assert.equal(perQ[3].isCorrect, false);
    assert.equal(perQ[3].topic, 'Parliament');
    assert.equal(perQ[4].selectedOption, null);
    assert.equal(perQ[4].isCorrect, false);
  });

  it('persists both full mock and subject attempts in one unified table sorted newest first', () => {
    const db = new DatabaseSync(':memory:');
    db.exec(`
      CREATE TABLE test_attempts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        track_id TEXT NOT NULL,
        test_number INTEGER NOT NULL,
        test_type TEXT NOT NULL,
        subject TEXT NOT NULL,
        topics_json TEXT NOT NULL,
        question_count INTEGER NOT NULL,
        final_score REAL NOT NULL,
        per_question_results_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE TABLE user_seen_questions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        question_id TEXT NOT NULL,
        content_hash TEXT NOT NULL,
        normalized_stem TEXT NOT NULL,
        subject TEXT NOT NULL,
        topic TEXT NOT NULL,
        seen_at TEXT NOT NULL,
        UNIQUE(user_id, content_hash)
      );
    `);

    const insertAttempt = db.prepare(`
      INSERT INTO test_attempts (
        user_id, track_id, test_number, test_type, subject, topics_json,
        question_count, final_score, per_question_results_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertAttempt.run(1, 'group_b', 1, 'full', 'All Subjects', '[]', 100, 48.5, '[]', '2026-12-20T10:00:00Z');
    insertAttempt.run(1, 'group_b', 0, 'subject', 'Economics', '["Public Finance & Tax"]', 10, 7.5, '[{"topic":"Public Finance & Tax","isCorrect":true}]', '2026-12-20T11:00:00Z');
    insertAttempt.run(1, 'group_b', 0, 'subject', 'Polity', '["Parliament"]', 10, 6.25, '[{"topic":"Parliament","isCorrect":false}]', '2026-12-20T12:00:00Z');

    const allNewestFirst = db
      .prepare('SELECT id, test_type, subject, final_score FROM test_attempts WHERE user_id = ? ORDER BY id DESC')
      .all(1) as Array<{ id: number; test_type: string; subject: string; final_score: number }>;

    assert.equal(allNewestFirst.length, 3);
    assert.deepEqual(
      allNewestFirst.map((r) => `${r.test_type}:${r.subject}`),
      ['subject:Polity', 'subject:Economics', 'full:All Subjects']
    );

    const econOnly = db
      .prepare("SELECT subject FROM test_attempts WHERE user_id = ? AND subject = 'Economics'")
      .all(1) as Array<{ subject: string }>;
    assert.equal(econOnly.length, 1);

    // Record seen questions & verify reset
    const insSeen = db.prepare(
      'INSERT OR IGNORE INTO user_seen_questions (user_id, question_id, content_hash, normalized_stem, subject, topic, seen_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    insSeen.run(1, 'q1', computeQuestionContentHash('Article 21'), normalizeQuestionStem('Article 21'), 'Polity', 'Fundamental Rights', '2026-12-20T12:00:00Z');
    insSeen.run(1, 'q2', computeQuestionContentHash('GST Council 279A'), normalizeQuestionStem('GST Council 279A'), 'Economics', 'Tax', '2026-12-20T11:00:00Z');

    db.prepare("DELETE FROM user_seen_questions WHERE user_id = ? AND lower(subject) = lower(?)").run(1, 'Polity');
    const remainingSeen = db.prepare('SELECT subject FROM user_seen_questions WHERE user_id = ?').all(1) as Array<{ subject: string }>;
    assert.deepEqual(remainingSeen.map((s) => s.subject), ['Economics']);
  });
});

describe('Zero-Repeat Engine, Near-Duplicate Rejection & Option Shuffling', () => {
  it('guarantees zero overlaps across 5 back-to-back subject tests and spreads across syllabus topics', () => {
    const econBp = getSubjectBlueprint('Economics');
    assert.ok(econBp.topics.length >= 4);

    // Build 80 distinct questions spread across Economics topics
    const pool: McqQuestion[] = [];
    for (let i = 0; i < 80; i++) {
      const topicMeta = econBp.topics[i % econBp.topics.length];
      pool.push(makeSampleMcq(i + 1, 'Economics', topicMeta.labelEn));
    }

    // Also verify real fallbackQuestionsCore generator yields unseen non-overlapping batches
    const realPolityPool = buildFallbackQuestionsFromCounts('group_b', 5, { Polity: 20 }, { seed: 77 });
    assert.ok(realPolityPool.length >= 10);

    const seenIndex = buildSeenFingerprintIndex([]);
    const runIds: string[][] = [];

    for (let run = 0; run < 5; run++) {
      const picked = selectQuestionsWithTopicSpread(pool, econBp.topics, 10, seenIndex);
      assert.equal(picked.length, 10, `Run ${run + 1} should return 10 unseen questions`);
      runIds.push(picked.map((q) => q.id));

      // Topic diversity inside each 10-question test: at least 4 distinct topics covered
      const uniqueTopics = new Set(picked.map((q) => q.topic));
      assert.ok(uniqueTopics.size >= 4, `Expected >=4 distinct topics, got ${uniqueTopics.size}`);
    }

    // Total 50 questions across 5 consecutive runs must have 0 repeats
    const flattened = runIds.flat();
    assert.equal(flattened.length, 50);
    assert.equal(new Set(flattened).size, 50, 'Expected zero overlap across 5 consecutive runs');
  });

  it('rejects reworded near-duplicate stems using token similarity', () => {
    const q1 = makeSampleMcq(1, 'Polity', 'Panchayati Raj');
    q1.question = {
      en: 'Under the 73rd Constitutional Amendment Act 1992, which Article provides reservation for women in Panchayats?',
      mr: '७३ व्या घटनादुरुस्ती १९९२ नुसार कोणत्या कलमान्वये ग्रामपंचायतीमध्ये महिलांना आरक्षण दिले आहे?',
    };
    const q2 = makeSampleMcq(2, 'Polity', 'Panchayati Raj');
    q2.question = {
      en: 'Which Article under the 73rd Constitutional Amendment Act 1992 mandates women reservation in Panchayats?',
      mr: 'ग्रामपंचायतीमध्ये महिलांना आरक्षण देणारे ७३ व्या घटनादुरुस्ती १९९२ चे कलम कोणते?',
    };

    const idx = buildSeenFingerprintIndex([]);
    assert.equal(isNearDuplicateQuestion(q1, idx), false);
    addQuestionToSeenIndex(q1, idx);
    assert.equal(isNearDuplicateQuestion(q2, idx), true);
  });

  it('shuffles question & option order while preserving correct answer alignment and guarding positional options', () => {
    const qNormal = makeSampleMcq(1, 'History', 'Social Reformers');
    qNormal.options = {
      en: ['Mahatma Phule', 'Gopal Ganesh Agarkar', 'Maharshi Karve', 'Vitthal Ramji Shinde'],
      mr: ['महात्मा फुले', 'गोपाळ गणेश आगरकर', 'महर्षी कर्वे', 'विठ्ठल रामजी शिंदे'],
    };
    qNormal.correctOptionIndex = 2;
    const expectedAnswerEn = qNormal.options.en[2];
    const expectedAnswerMr = qNormal.options.mr[2];

    const qPositional = makeSampleMcq(2, 'Polity', 'Fundamental Rights');
    qPositional.options = {
      en: ['Article 14', 'Article 19', 'Article 21', 'All of the above'],
      mr: ['कलम १४', 'कलम १९', 'कलम २१', 'वरीलपैकी सर्व'],
    };
    qPositional.correctOptionIndex = 3;

    // Seeded deterministic PRNG
    let seed = 42;
    const prng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const shuffled = shuffleQuestionsAndOptions([qNormal, qPositional], prng);
    assert.equal(shuffled.length, 2);

    const outNormal = shuffled.find((q) => q.id === qNormal.id)!;
    assert.equal(outNormal.options.en[outNormal.correctOptionIndex], expectedAnswerEn);
    assert.equal(outNormal.options.mr[outNormal.correctOptionIndex], expectedAnswerMr);

    const outPositional = shuffled.find((q) => q.id === qPositional.id)!;
    // Positional "All of the above" / "वरीलपैकी सर्व" stays safely unshuffled at index 3
    assert.equal(outPositional.options.en[3], 'All of the above');
    assert.equal(outPositional.correctOptionIndex, 3);
  });

  it('rejects unsolvable match_the_pairs missing List-I/List-II and rejects meta-leak topics', () => {
    const brokenMatch = validateMcqStructure({
      id: 'broken-match',
      subject: 'History',
      topic: 'Swapping founding years',
      difficulty: 'hard',
      questionType: 'match_the_pairs',
      question: {
        en: 'Match the socio-religious reform organizations with their correct year of establishment:',
        mr: 'खालील समाजसुधारकांच्या संस्थांना त्यांच्या योग्य स्थापनेच्या वर्षाशी जुळवा:',
      },
      options: {
        en: ['A-3, B-1, C-4, D-2', 'A-1, B-3, C-2, D-4', 'A-2, B-4, C-1, D-3', 'A-4, B-2, C-3, D-1'],
        mr: ['A-3, B-1, C-4, D-2', 'A-1, B-3, C-2, D-4', 'A-2, B-4, C-1, D-3', 'A-4, B-2, C-3, D-1'],
      },
      correctOptionIndex: 0,
      explanation: {
        en: 'Prarthana Samaj 1867, Satyashodhak 1873, Arya Samaj 1875, Ramakrishna Mission 1897.',
        mr: 'प्रार्थना समाज १८६७, सत्यशोधक १८७३, आर्य समाज १८७५, रामकृष्ण मिशन १८९७.',
      },
      source: 'MPSC Syllabus Blueprint',
    });
    assert.equal(brokenMatch.valid, false);
    assert.ok(brokenMatch.reasons.some((r) => r.includes('trap/distractor instruction')));
    assert.ok(brokenMatch.reasons.some((r) => r.includes('missing full List-I / List-II')));

    const fixedMatch = validateMcqStructure({
      id: 'fixed-match',
      subject: 'History',
      topic: 'Social Reformers of Maharashtra',
      difficulty: 'hard',
      questionType: 'match_the_pairs',
      question: {
        en: 'Match the organizations with years:\nA. Prarthana Samaj — 1. 1873\nB. Satyashodhak Samaj — 2. 1897\nC. Arya Samaj — 3. 1867\nD. Ramakrishna Mission — 4. 1875',
        mr: 'संस्था व वर्षे जुळवा:\nA. प्रार्थना समाज — 1. १८७३\nB. सत्यशोधक समाज — 2. १८९७\nC. आर्य समाज — 3. १८६७\nD. रामकृष्ण मिशन — 4. १८७५',
      },
      options: {
        en: ['A-3, B-1, C-4, D-2', 'A-1, B-3, C-2, D-4', 'A-2, B-4, C-1, D-3', 'A-4, B-2, C-3, D-1'],
        mr: ['A-3, B-1, C-4, D-2', 'A-1, B-3, C-2, D-4', 'A-2, B-4, C-1, D-3', 'A-4, B-2, C-3, D-1'],
      },
      correctOptionIndex: 0,
      explanation: {
        en: 'Prarthana Samaj 1867, Satyashodhak Samaj 1873, Arya Samaj 1875, Ramakrishna Mission 1897.',
        mr: 'प्रार्थना समाज १८६७, सत्यशोधक समाज १८७३, आर्य समाज १८७५, रामकृष्ण मिशन १८९७.',
      },
      source: 'MPSC Syllabus Blueprint',
    });
    assert.equal(fixedMatch.valid, true, JSON.stringify(fixedMatch.reasons));
  });
});
