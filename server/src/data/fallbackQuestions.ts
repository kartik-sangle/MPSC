import type { ExamTrackId, McqQuestion } from '../types.js';
import { allocateSubjectCounts } from './syllabusKnowledgeBase.js';
import { buildFallbackQuestionsFromCounts } from './fallbackQuestionsCore.js';
import { checkPyqSimilarity } from '../services/pyqAntiCopyService.js';

export function buildFallbackQuestions(
  trackId: ExamTrackId,
  testNumber: number,
  questionCount: number,
  options?: {
    excludedStems?: Set<string>;
    seed?: number;
    language?: 'mr' | 'en';
  }
): McqQuestion[] {
  const counts = allocateSubjectCounts(trackId, questionCount);
  return buildFallbackQuestionsFromCounts(trackId, testNumber, counts, {
    ...options,
    excludePredicate: (q) => checkPyqSimilarity(q).isTooSimilar,
  });
}
