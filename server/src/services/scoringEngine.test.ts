import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateAttempt, getDurationMinutes, getMarkingRule } from './scoringEngine.ts';

describe('Official MPSC 2026 Examination Scheme Marking Engine', () => {
  it('verifies Group C & Group B Prelims rules (+1.00 / -0.25, 60 min for 100 Qs, 40% pass)', () => {
    for (const trackId of ['group_c', 'group_b'] as const) {
      const rule = getMarkingRule(trackId);
      assert.equal(rule.marksPerCorrect, 1.0);
      assert.equal(rule.negativeMarksPerIncorrect, 0.25);
      assert.equal(rule.passingPercentage, 40);
      assert.equal(getDurationMinutes(trackId, 100), 60);
      assert.equal(getDurationMinutes(trackId, 50), 30);
      assert.equal(getDurationMinutes(trackId, 25), 15);
    }
  });

  it('verifies Rajya Seva GS Paper 1 & Technical Services rules (+2.00 / -0.50, 120 min for 100 Qs, 40% pass)', () => {
    for (const trackId of [
      'rajya_seva',
      'tech_prelims',
      'tech_mains_civil',
      'tech_mains_mech_elec',
      'tech_mains_agri',
      'tech_mains_forest',
    ] as const) {
      const rule = getMarkingRule(trackId);
      assert.equal(rule.marksPerCorrect, 2.0);
      assert.equal(rule.negativeMarksPerIncorrect, 0.5);
      assert.equal(rule.passingPercentage, 40);
      assert.equal(getDurationMinutes(trackId, 100), 120);
    }
  });

  it('verifies AMVI Mains rules (150 Qs, 300 Marks, 90 min, +2.00 / -0.50, 40% pass)', () => {
    const rule = getMarkingRule('tech_mains_amvi');
    assert.equal(rule.marksPerCorrect, 2.0);
    assert.equal(rule.negativeMarksPerIncorrect, 0.5);
    assert.equal(rule.passingPercentage, 40);
    assert.equal(getDurationMinutes('tech_mains_amvi', 150), 90);
    assert.equal(getDurationMinutes('tech_mains_amvi', 100), 60);
    assert.equal(getDurationMinutes('tech_mains_amvi', 50), 30);
  });

  it('verifies Group C & Group B Post-Wise Mains rules incl. Talathi 2026 (+2.00 / -0.50, 60 min for 100 Qs, 40% pass)', () => {
    for (const trackId of [
      'gc_talathi_p1',
      'gc_talathi_p2',
      'gc_clerk_p1',
      'gc_tax_p2',
      'gb_psi_p2',
      'gb_sti_p2',
      'gb_aso_p2',
      'gb_sr_p2',
    ] as const) {
      const rule = getMarkingRule(trackId);
      assert.equal(rule.marksPerCorrect, 2.0);
      assert.equal(rule.negativeMarksPerIncorrect, 0.5);
      assert.equal(rule.passingPercentage, 40);
      assert.equal(getDurationMinutes(trackId, 100), 60);
    }

    const questions = Array.from({ length: 10 }, (_, idx) => ({
      id: `tq${idx + 1}`,
      subject: idx < 5 ? 'Marathi Grammar & Vocabulary' : 'English Grammar & Comprehension',
      correctOptionIndex: 0 as const,
    }));

    // 4 correct (+8.00), 6 wrong (-3.00 penalty) -> 5.00 / 20.00 = 25% -> FAILS MPSC 40% cutoff
    const failAnswers = Object.fromEntries(questions.map((q, i) => [q.id, i < 4 ? 0 : 1]));
    const failRes = evaluateAttempt('gc_talathi_p1', questions, failAnswers);
    assert.equal(failRes.positiveMarks, 8.0);
    assert.equal(failRes.negativeMarks, 3.0);
    assert.equal(failRes.finalScore, 5.0);
    assert.equal(failRes.scorePercentage, 25);
    assert.equal(failRes.passed, false);

    // 5 correct (+10.00), 4 wrong (-2.00), 1 unattempted -> 8.00 / 20.00 = 40% -> PASSES >= 40%
    const passAnswers = Object.fromEntries(
      questions.map((q, i) => [q.id, i < 5 ? 0 : i < 9 ? 1 : null])
    );
    const passRes = evaluateAttempt('gc_talathi_p1', questions, passAnswers);
    assert.equal(passRes.finalScore, 8.0);
    assert.equal(passRes.negativeMarks, 2.0);
    assert.equal(passRes.scorePercentage, 40);
    assert.equal(passRes.passed, true);
  });

  it('retains exact fractional decimals (.25 / .50 / .75) without rounding for 1/4th negative marking', () => {
    const questions = Array.from({ length: 10 }, (_, idx) => ({
      id: `q${idx + 1}`,
      subject: idx < 5 ? 'Polity' : 'History',
      correctOptionIndex: 0 as const,
    }));

    const answers: Record<string, number | null> = {
      q1: 0,
      q2: 0,
      q3: 0,
      q4: 0,
      q5: 0,
      q6: 1,
      q7: 2,
      q8: 3,
      q9: null,
    };

    const result = evaluateAttempt('group_b', questions, answers);
    assert.equal(result.finalScore, 4.25);
    assert.equal(result.scorePercentage, 42.5);
    assert.equal(result.accuracyPercentage, 62.5);
    assert.equal(result.passed, true);
  });

  it('calculates Rajya Seva GS Paper 1 score accurately (+2.00 / -0.50)', () => {
    const questions = Array.from({ length: 10 }, (_, idx) => ({
      id: `q${idx + 1}`,
      subject: 'Economics',
      correctOptionIndex: 2 as const,
    }));

    const answers: Record<string, number | null> = {
      q1: 2,
      q2: 2,
      q3: 2,
      q4: 2,
      q5: 0,
      q6: 1,
      q7: 3,
      q8: 0,
    };

    const result = evaluateAttempt('rajya_seva', questions, answers);
    assert.equal(result.positiveMarks, 8.0);
    assert.equal(result.negativeMarks, 2.0);
    assert.equal(result.finalScore, 6.0);
    assert.equal(result.maxScore, 20.0);
    assert.equal(result.scorePercentage, 30);
    assert.equal(result.passed, false);
  });

  it('verifies Rajya Seva CSAT Paper 2 (+2.50 / -0.625, 33% qualifying) and computes weakTopics', () => {
    const rule = getMarkingRule('rajya_seva_csat');
    assert.equal(rule.marksPerCorrect, 2.5);
    assert.equal(rule.negativeMarksPerIncorrect, 0.625);
    assert.equal(rule.passingPercentage, 33);
    assert.equal(getDurationMinutes('rajya_seva_csat', 80), 120);

    const questions = [
      { id: 'c1', subject: 'Reading Comprehension & Language', topic: 'Inference', correctOptionIndex: 0 as const },
      { id: 'c2', subject: 'Reading Comprehension & Language', topic: 'Inference', correctOptionIndex: 1 as const },
      { id: 'c3', subject: 'Logical Reasoning & Analytical Ability', topic: 'Syllogism', correctOptionIndex: 2 as const },
      { id: 'c4', subject: 'Logical Reasoning & Analytical Ability', topic: 'Syllogism', correctOptionIndex: 3 as const },
      { id: 'c5', subject: 'Basic Numeracy, DI & Decision Making', topic: 'Percentage', correctOptionIndex: 0 as const },
    ];
    // 2 correct (+5.00), 1 incorrect (-0.625), 2 unattempted -> 4.375 / 12.50 = 35% >= 33% -> PASS
    const res = evaluateAttempt('rajya_seva_csat', questions, {
      c1: 0,
      c2: 1,
      c3: 0, // incorrect in Syllogism
      c4: null,
      c5: null,
    });
    assert.equal(res.positiveMarks, 5.0);
    assert.equal(res.negativeMarks, 0.625);
    assert.equal(res.finalScore, 4.375);
    assert.equal(res.scorePercentage, 35);
    assert.equal(res.passed, true);
    assert.ok(res.weakTopics && res.weakTopics.some((wt) => wt.topic === 'Syllogism'));
  });
});
