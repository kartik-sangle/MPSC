import { EXAM_TRACKS } from '../data/syllabusKnowledgeBase.js';
import type { ExamTrackId, MarkingRule, McqQuestion, ScoreResult, SubjectBreakdownItem } from '../types.js';

export function getMarkingRule(trackId: ExamTrackId): MarkingRule {
  const track = EXAM_TRACKS[trackId];
  if (!track) {
    throw new Error(`Unsupported exam track: ${trackId}`);
  }
  return {
    trackId: track.id,
    marksPerCorrect: track.marksPerCorrect,
    negativeMarksPerIncorrect: track.negativeMarksPerIncorrect,
    defaultDurationMinutesFor100Q: track.defaultDurationMinutes,
    passingPercentage: track.passingPercentage,
  };
}

export function getDurationMinutes(trackId: ExamTrackId, questionCount: number): number {
  const track = EXAM_TRACKS[trackId];
  if (!track) {
    throw new Error(`Unsupported exam track: ${trackId}`);
  }
  const scaled = Math.round(
    (track.defaultDurationMinutes * questionCount) / track.defaultQuestionCount
  );
  return Math.max(5, scaled);
}

function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Official MPSC 2026 Marking System Calculator
 * Formula: Final Score = (Correct * Marks_Per_Q) - (Incorrect * Penalty_Per_Q)
 * Unattempted questions carry 0 marks.
 * Retains exact decimal fractions (.25 / .50 / .75) without integer rounding.
 * MPSC 2026 Prelims & Mains tracks use 1/4th negative marking and >= 40% passing threshold.
 */
export function evaluateAttempt(
  trackId: ExamTrackId,
  questions: Pick<McqQuestion, 'id' | 'subject' | 'correctOptionIndex'>[],
  answersByQuestionId: Record<string, number | null | undefined>
): ScoreResult {
  if (questions.length === 0) {
    throw new Error('Cannot evaluate an attempt with zero questions');
  }

  const rule = getMarkingRule(trackId);
  let totalCorrect = 0;
  let totalIncorrect = 0;
  let totalUnattempted = 0;

  const subjectStats = new Map<
    string,
    { total: number; correct: number; incorrect: number; unattempted: number }
  >();

  for (const question of questions) {
    const selected = answersByQuestionId[question.id];
    const current = subjectStats.get(question.subject) ?? {
      total: 0,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
    };
    current.total += 1;

    if (selected === null || selected === undefined) {
      totalUnattempted += 1;
      current.unattempted += 1;
    } else if (selected === question.correctOptionIndex) {
      totalCorrect += 1;
      current.correct += 1;
    } else {
      totalIncorrect += 1;
      current.incorrect += 1;
    }

    subjectStats.set(question.subject, current);
  }

  const positiveMarks = roundToTwo(totalCorrect * rule.marksPerCorrect);
  const negativeMarks = roundToTwo(totalIncorrect * rule.negativeMarksPerIncorrect);
  const finalScore = roundToTwo(positiveMarks - negativeMarks);
  const maxScore = roundToTwo(questions.length * rule.marksPerCorrect);

  const scorePercentage = maxScore > 0 ? roundToTwo((finalScore / maxScore) * 100) : 0;
  const attemptedCount = totalCorrect + totalIncorrect;
  const accuracyPercentage =
    attemptedCount > 0 ? roundToTwo((totalCorrect / attemptedCount) * 100) : 0;
  const passed = scorePercentage >= rule.passingPercentage;

  const subjectBreakdown: SubjectBreakdownItem[] = Array.from(subjectStats.entries()).map(
    ([subject, stats]) => {
      const subjectAttempted = stats.correct + stats.incorrect;
      const marksObtained = roundToTwo(
        stats.correct * rule.marksPerCorrect - stats.incorrect * rule.negativeMarksPerIncorrect
      );
      const maxMarks = roundToTwo(stats.total * rule.marksPerCorrect);
      return {
        subject,
        total: stats.total,
        correct: stats.correct,
        incorrect: stats.incorrect,
        unattempted: stats.unattempted,
        accuracyPercentage:
          subjectAttempted > 0 ? roundToTwo((stats.correct / subjectAttempted) * 100) : 0,
        marksObtained,
        maxMarks,
      };
    }
  );

  return {
    trackId,
    totalQuestions: questions.length,
    totalCorrect,
    totalIncorrect,
    totalUnattempted,
    marksPerCorrect: rule.marksPerCorrect,
    negativeMarksPerIncorrect: rule.negativeMarksPerIncorrect,
    positiveMarks,
    negativeMarks,
    finalScore,
    maxScore,
    scorePercentage,
    accuracyPercentage,
    passed,
    passingPercentage: rule.passingPercentage,
    subjectBreakdown,
  };
}
