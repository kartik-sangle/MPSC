import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  AllAiProvidersFailedError,
  executeWithProviderFallback,
  getConfiguredAiProvidersHealth,
} from './aiProviderService.js';
import { formatFriendlyAiError } from './geminiService.js';
import { buildFallbackQuestions } from '../data/fallbackQuestions.js';
import {
  isMostlyDevanagariText,
  validateMcqStructure,
  type ValidatableMcq,
} from './questionValidator.js';
import { checkPyqSimilarity } from './pyqAntiCopyService.js';

describe('Multi-Provider AI Fallback Chain (Gemini -> Claude -> OpenAI)', () => {
  it('uses Gemini primary first when available', async () => {
    const called: string[] = [];
    const res = await executeWithProviderFallback(
      { prompt: 'Generate 1 Polity MCQ' },
      {
        runGemini: async () => {
          called.push('gemini');
          return { text: '{"ok":true}', model: 'gemini-3.5-flash-lite' };
        },
        runClaude: async () => {
          called.push('claude');
          return { text: '{"ok":true}', model: 'claude-3-5-sonnet-latest' };
        },
        runOpenAi: async () => {
          called.push('openai');
          return { text: '{"ok":true}', model: 'gpt-4o-mini' };
        },
      }
    );

    assert.equal(res.providerUsed, 'gemini');
    assert.deepEqual(called, ['gemini']);
    assert.equal(res.attempts.length, 1);
    assert.equal(res.attempts[0].ok, true);
  });

  it('falls back cleanly to Claude when Gemini fails', async () => {
    const called: string[] = [];
    const res = await executeWithProviderFallback(
      { prompt: 'Generate 1 Economy MCQ' },
      {
        runGemini: async () => {
          called.push('gemini');
          throw new Error('429 RESOURCE_EXHAUSTED: Gemini quota exhausted');
        },
        runClaude: async () => {
          called.push('claude');
          return { text: '{"fallback":"claude"}', model: 'claude-3-5-sonnet-latest' };
        },
        runOpenAi: async () => {
          called.push('openai');
          return { text: '{"fallback":"openai"}', model: 'gpt-4o-mini' };
        },
      }
    );

    assert.equal(res.providerUsed, 'claude');
    assert.deepEqual(called, ['gemini', 'claude']);
    assert.equal(res.attempts.length, 2);
    assert.equal(res.attempts[0].ok, false);
    assert.match(res.attempts[0].reason || '', /429/);
    assert.equal(res.attempts[1].ok, true);
  });

  it('falls back cleanly to OpenAI when both Gemini and Claude fail', async () => {
    const called: string[] = [];
    const res = await executeWithProviderFallback(
      { prompt: 'Generate 1 Geography MCQ' },
      {
        runGemini: async () => {
          called.push('gemini');
          throw new Error('503 Gemini Service Unavailable');
        },
        runClaude: async () => {
          called.push('claude');
          throw new Error('Claude API 529 overloaded');
        },
        runOpenAi: async () => {
          called.push('openai');
          return { text: '{"fallback":"openai"}', model: 'gpt-4o-mini' };
        },
      }
    );

    assert.equal(res.providerUsed, 'openai');
    assert.deepEqual(called, ['gemini', 'claude', 'openai']);
    assert.equal(res.attempts.length, 3);
    assert.equal(res.attempts[0].ok, false);
    assert.equal(res.attempts[1].ok, false);
    assert.equal(res.attempts[2].ok, true);
  });

  it('throws AllAiProvidersFailedError with friendly bilingual notices when all 3 fail', async () => {
    let caught: unknown;
    try {
      await executeWithProviderFallback(
        { prompt: 'Generate 1 Science MCQ' },
        {
          runGemini: async () => {
            throw new Error('Gemini simulated outage');
          },
          runClaude: async () => {
            throw new Error('Claude simulated outage');
          },
          runOpenAi: async () => {
            throw new Error('OpenAI simulated outage');
          },
        }
      );
    } catch (err) {
      caught = err;
    }

    assert.ok(caught instanceof AllAiProvidersFailedError);
    assert.equal(caught.attempts.length, 3);
    assert.deepEqual(
      caught.attempts.map((a) => a.provider),
      ['gemini', 'claude', 'openai']
    );

    const mrMsg = formatFriendlyAiError(caught, 'mr');
    const enMsg = formatFriendlyAiError(caught, 'en');
    assert.ok(mrMsg.includes('Gemini') && mrMsg.includes('Claude') && mrMsg.includes('OpenAI'));
    assert.ok(enMsg.includes('Gemini') && enMsg.includes('Claude') && enMsg.includes('OpenAI'));
    assert.ok(!mrMsg.includes('Error:'));
    assert.ok(!enMsg.includes('Error:'));
  });

  it('reports public-safe AI provider health without leaking key characters', () => {
    const health = getConfiguredAiProvidersHealth();
    const serialized = JSON.stringify(health);
    assert.equal(typeof health.primary.configured, 'boolean');
    assert.equal(health.primary.provider, 'gemini');
    assert.deepEqual(
      health.fallbacks.map((f) => f.provider),
      ['claude', 'openai']
    );
    assert.equal(/AIza|sk-ant|sk-/i.test(serialized), false);
  });
});

describe('Full 100-Question MPSC Combine Prelims Paper Audit (Marathi + Blueprint + Anti-PYQ)', () => {
  it('verifies 100 questions, exact subject blueprint, single answer, Devanagari Marathi, and zero PYQ labels', () => {
    const paper = buildFallbackQuestions('group_b', 1, 100, {
      seed: 20261218,
    });

    assert.equal(paper.length, 100);

    const subjectCounts = new Map<string, number>();
    const seenStems = new Set<string>();
    const optionCountBuckets = [0, 0, 0, 0];

    for (const q of paper) {
      subjectCounts.set(q.subject, (subjectCounts.get(q.subject) || 0) + 1);

      const stemNorm = q.question.en.trim().toLowerCase();
      assert.equal(seenStems.has(stemNorm), false, `Duplicate stem detected: ${q.id}`);
      seenStems.add(stemNorm);

      // Zero "PYQ" labels on stems, sources, or explanations
      const combinedText = `${q.question.en} ${q.question.mr} ${q.source || ''} ${q.explanation.en} ${q.explanation.mr}`;
      assert.equal(/\bPYQ\b/i.test(combinedText), false, `Stray PYQ label found on ${q.id}`);

      // Structure & Marathi Devanagari language validation
      const mrCheck = validateMcqStructure(q as unknown as ValidatableMcq, 'mr');
      assert.equal(mrCheck.valid, true, `Question ${q.id} (${q.subject}) failed mr check: ${mrCheck.reasons.join('; ')} | stem=${q.question.mr.slice(0, 60)}`);
      assert.equal(isMostlyDevanagariText(q.question.mr, 'stem_or_exp'), true, `Question stem ${q.id} not Marathi`);

      const enCheck = validateMcqStructure(q as unknown as ValidatableMcq, 'en');
      assert.equal(enCheck.valid, true, `Question ${q.id} failed en check: ${enCheck.reasons.join('; ')}`);

      // Similarity / Anti-PYQ copy guard check
      const simCheck = checkPyqSimilarity({
        questionEn: q.question.en,
        questionMr: q.question.mr,
        optionsEn: q.options.en,
        optionsMr: q.options.mr,
      });
      assert.equal(
        simCheck.isTooSimilar,
        false,
        `Question ${q.id} flagged too close to PYQ (sim=${simCheck.maxSimilarity}, shared=${simCheck.sharedTokens})`
      );

      optionCountBuckets[q.correctOptionIndex] += 1;
    }

    // Blueprint check: 10 History, 10 Geography, 15 Polity, 15 Economics, 15 Science, 20 Maths & Reasoning, 15 Current Affairs
    assert.equal(subjectCounts.get('History'), 10);
    assert.equal(subjectCounts.get('Geography'), 10);
    assert.equal(subjectCounts.get('Polity'), 15);
    assert.equal(subjectCounts.get('Economics'), 15);
    assert.equal(subjectCounts.get('General Science'), 15);
    assert.equal(subjectCounts.get('Math & Reasoning'), 20);
    assert.equal(subjectCounts.get('Current Affairs'), 15);

    // Every answer option A-D used meaningfully across the 100-question paper
    for (const bucket of optionCountBuckets) {
      assert.ok(bucket >= 10, `Answer distribution skewed across A-D: ${optionCountBuckets}`);
    }
  });
});
