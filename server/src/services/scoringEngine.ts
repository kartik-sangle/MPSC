import { EXAM_TRACKS } from '../data/syllabusKnowledgeBase.js';
import type {
  ExamTrackId,
  MarkingRule,
  McqQuestion,
  PerQuestionResult,
  ScoreResult,
  SubjectBreakdownItem,
  TopicBreakdownItem,
} from '../types.js';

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

function roundScore(value: number): number {
  return Math.round((value + Number.EPSILON) * 1000) / 1000;
}

function roundToTwo(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function isValidOptionIndex(val: unknown): val is 0 | 1 | 2 | 3 {
  return val === 0 || val === 1 || val === 2 || val === 3;
}

/**
 * Official MPSC 2026 Marking System Calculator
 * Formula: Final Score = (Correct * Marks_Per_Q) - (Incorrect * Penalty_Per_Q)
 * Unattempted questions carry 0 marks.
 * Retains exact decimal fractions (.25 / .50 / .625 / .75) without integer rounding.
 * Negative marking is 1/4th across all Prelims & Mains tracks.
 */
export function evaluateAttempt(
  trackId: ExamTrackId,
  questions: (Pick<McqQuestion, 'id' | 'subject' | 'correctOptionIndex'> & { topic?: string })[],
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
  const topicStats = new Map<
    string,
    { subject: string; topic: string; total: number; correct: number; incorrect: number; unattempted: number }
  >();

  for (const question of questions) {
    const rawSelected = answersByQuestionId[question.id];
    const selected = isValidOptionIndex(rawSelected) ? rawSelected : null;
    const current = subjectStats.get(question.subject) ?? {
      total: 0,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
    };
    current.total += 1;

    const topicName = (question.topic || question.subject).trim();
    const topicKey = `${question.subject}::${topicName}`;
    const tStats = topicStats.get(topicKey) ?? {
      subject: question.subject,
      topic: topicName,
      total: 0,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
    };
    tStats.total += 1;

    if (selected === null) {
      totalUnattempted += 1;
      current.unattempted += 1;
      tStats.unattempted += 1;
    } else if (selected === question.correctOptionIndex) {
      totalCorrect += 1;
      current.correct += 1;
      tStats.correct += 1;
    } else {
      totalIncorrect += 1;
      current.incorrect += 1;
      tStats.incorrect += 1;
    }

    subjectStats.set(question.subject, current);
    topicStats.set(topicKey, tStats);
  }

  const positiveMarks = roundScore(totalCorrect * rule.marksPerCorrect);
  const negativeMarks = roundScore(totalIncorrect * rule.negativeMarksPerIncorrect);
  const finalScore = roundScore(positiveMarks - negativeMarks);
  const maxScore = roundScore(questions.length * rule.marksPerCorrect);

  const scorePercentage = maxScore > 0 ? roundToTwo((finalScore / maxScore) * 100) : 0;
  const attemptedCount = totalCorrect + totalIncorrect;
  const accuracyPercentage =
    attemptedCount > 0 ? roundToTwo((totalCorrect / attemptedCount) * 100) : 0;
  const passed = scorePercentage >= rule.passingPercentage;

  const subjectBreakdown: SubjectBreakdownItem[] = Array.from(subjectStats.entries()).map(
    ([subject, stats]) => {
      const subjectAttempted = stats.correct + stats.incorrect;
      const marksObtained = roundScore(
        stats.correct * rule.marksPerCorrect - stats.incorrect * rule.negativeMarksPerIncorrect
      );
      const subjectMax = roundScore(stats.total * rule.marksPerCorrect);
      return {
        subject,
        total: stats.total,
        correct: stats.correct,
        incorrect: stats.incorrect,
        unattempted: stats.unattempted,
        accuracyPercentage:
          subjectAttempted > 0 ? roundToTwo((stats.correct / subjectAttempted) * 100) : 0,
        marksObtained,
        maxMarks: subjectMax,
      };
    }
  );

  const topicBreakdown: TopicBreakdownItem[] = Array.from(topicStats.values())
    .map((ts) => {
      const att = ts.correct + ts.incorrect;
      return {
        subject: ts.subject,
        topic: ts.topic,
        total: ts.total,
        correct: ts.correct,
        incorrect: ts.incorrect,
        unattempted: ts.unattempted,
        accuracyPercentage: att > 0 ? roundToTwo((ts.correct / att) * 100) : 0,
      };
    })
    .sort((a, b) => {
      if (b.incorrect !== a.incorrect) return b.incorrect - a.incorrect;
      return a.accuracyPercentage - b.accuracyPercentage;
    });

  const weakTopics = topicBreakdown
    .filter((t) => t.incorrect > 0 || (t.total > t.unattempted && t.accuracyPercentage < 60))
    .slice(0, 6);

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
    topicBreakdown,
    weakTopics,
  };
}

export function computePerQuestionResults(
  questions: (Pick<McqQuestion, 'id' | 'subject' | 'correctOptionIndex'> & { topic?: string })[],
  answersByQuestionId: Record<string, number | null | undefined>,
  questionTimings?: Record<string, number>
): PerQuestionResult[] {
  return questions.map((q) => {
    const rawSelected = answersByQuestionId[q.id];
    const selectedOption = isValidOptionIndex(rawSelected) ? rawSelected : null;
    const rawTime = questionTimings ? Number(questionTimings[q.id] ?? 0) : 0;
    return {
      questionId: q.id,
      subject: q.subject,
      topic: (q.topic || q.subject).trim(),
      selectedOption,
      correctOption: q.correctOptionIndex,
      isCorrect: selectedOption !== null && selectedOption === q.correctOptionIndex,
      timeSpentSeconds: Number.isFinite(rawTime) && rawTime > 0 ? Math.round(rawTime) : 0,
    };
  });
}
