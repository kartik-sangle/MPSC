import { env } from '../config/env.js';

export type AiProviderId = 'gemini' | 'claude' | 'openai';

export interface ProviderAttemptTrace {
  provider: AiProviderId;
  model: string;
  ok: boolean;
  reason?: string;
}

export class AllAiProvidersFailedError extends Error {
  public readonly attempts: ProviderAttemptTrace[];
  public readonly friendlyMessageMr: string;
  public readonly friendlyMessageEn: string;

  constructor(attempts: ProviderAttemptTrace[]) {
    const friendlyMessageMr =
      'तात्पुरती AI सेवा अनुपलब्ध आहे (Gemini, Claude व OpenAI तिन्ही प्रदात्यांचा प्रयत्न अयशस्वी). कृपया थोड्या वेळाने पुन्हा प्रयत्न करा किंवा अभ्यास बँकेतून सराव सुरू ठेवा.';
    const friendlyMessageEn =
      'AI providers are temporarily unavailable (Gemini primary plus Claude & OpenAI fallbacks all failed). Please retry shortly or continue with the verified syllabus bank.';
    super(`${friendlyMessageMr} (${friendlyMessageEn})`);
    this.name = 'AllAiProvidersFailedError';
    this.attempts = attempts;
    this.friendlyMessageMr = friendlyMessageMr;
    this.friendlyMessageEn = friendlyMessageEn;
  }
}

export interface StructuredPromptParams {
  prompt: string;
  temperature?: number;
  jsonSchemaDescription?: string;
  targetLanguage?: 'mr' | 'en';
}

export interface AiFallbackResult<T> {
  rawText: string;
  parsed?: T;
  providerUsed: AiProviderId;
  modelUsed: string;
  attempts: ProviderAttemptTrace[];
}

export interface AiProviderAdapters {
  runGemini: (params: StructuredPromptParams) => Promise<{ text: string; model: string }>;
  runClaude: (params: StructuredPromptParams) => Promise<{ text: string; model: string }>;
  runOpenAi: (params: StructuredPromptParams) => Promise<{ text: string; model: string }>;
}

/** Calls Anthropic Claude Messages API via fetch without storing any secrets in client code. */
export async function defaultCallClaudeMessagesApi(
  params: StructuredPromptParams & { apiKey?: string; model?: string }
): Promise<{ text: string; model: string }> {
  const apiKey = (params.apiKey ?? env.anthropicApiKey).trim();
  const model = (params.model ?? env.anthropicModel).trim() || 'claude-3-5-sonnet-latest';
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY not configured on server.');
  }

  const langDirective =
    params.targetLanguage === 'mr'
      ? ' TARGET LANGUAGE = MARATHI (मराठी Devanagari ONLY for stems, options, and explanations — translate ALL organisms, diseases, organs, and scientific processes into Marathi Devanagari; allow only SI units, chemical formulas, and standard acronyms like DNA, RNA, pH, ATP, RBI, GST).'
      : '';
  const systemMsg =
    `You are an MPSC Maharashtra civil services academic generator.${langDirective} Reply strictly with valid JSON matching the requested schema. Do not include markdown fences or extra commentary.`;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      temperature: params.temperature ?? 0.25,
      system: systemMsg,
      messages: [
        {
          role: 'user',
          content: params.jsonSchemaDescription
            ? `${params.prompt}\n\nSTRICT JSON SCHEMA REQUIREMENT:\n${params.jsonSchemaDescription}`
            : params.prompt,
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Claude API ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    content?: Array<{ type?: string; text?: string }>;
  };
  const text = (data.content || [])
    .filter((c) => c.type === 'text' && c.text)
    .map((c) => c.text)
    .join('\n')
    .trim();

  if (!text) {
    throw new Error('Claude returned empty content.');
  }
  return { text, model };
}

/** Calls OpenAI Chat Completions API via fetch with strict JSON output mode. */
export async function defaultCallOpenAiChatApi(
  params: StructuredPromptParams & { apiKey?: string; model?: string }
): Promise<{ text: string; model: string }> {
  const apiKey = (params.apiKey ?? env.openaiApiKey).trim();
  const model = (params.model ?? env.openaiModel).trim() || 'gpt-4o-mini';
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY not configured on server.');
  }

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: params.temperature ?? 0.25,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            params.targetLanguage === 'mr'
              ? 'You are an MPSC Maharashtra civil services academic generator. Write questionMr, all 4 optionsMr, and explanationMr strictly in natural Marathi Devanagari script (ALL organisms, diseases, organs, and processes MUST be in Marathi; keep only SI units, chemical formulas, and abbreviations like DNA, RNA, pH in English). Return strictly valid JSON matching the exact requested schema.'
              : 'You are an MPSC Maharashtra civil services academic generator. Return strictly valid JSON matching the exact requested schema.',
        },
        {
          role: 'user',
          content: params.jsonSchemaDescription
            ? `${params.prompt}\n\nSTRICT JSON SCHEMA REQUIREMENT:\n${params.jsonSchemaDescription}`
            : params.prompt,
        },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`OpenAI API ${res.status}: ${errText.slice(0, 200)}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string | null } }>;
  };
  const text = (data.choices?.[0]?.message?.content || '').trim();
  if (!text) {
    throw new Error('OpenAI returned empty content.');
  }
  return { text, model };
}

/**
 * Executes an AI JSON generation call across the strict fallback chain:
 *   1. Gemini (Primary)
 *   2. Claude / Anthropic (Fallback 1)
 *   3. OpenAI (Fallback 2)
 * Throws AllAiProvidersFailedError with structured attempt trace and bilingual message if all 3 fail.
 */
export async function executeWithProviderFallback(
  params: StructuredPromptParams,
  adapters: AiProviderAdapters
): Promise<AiFallbackResult<unknown>> {
  const attempts: ProviderAttemptTrace[] = [];

  const chain: Array<{
    id: AiProviderId;
    defaultModel: string;
    runner: (p: StructuredPromptParams) => Promise<{ text: string; model: string }>;
  }> = [
    { id: 'gemini', defaultModel: env.geminiModel, runner: adapters.runGemini },
    { id: 'claude', defaultModel: env.anthropicModel, runner: adapters.runClaude },
    { id: 'openai', defaultModel: env.openaiModel, runner: adapters.runOpenAi },
  ];

  for (const step of chain) {
    try {
      const result = await step.runner(params);
      attempts.push({ provider: step.id, model: result.model || step.defaultModel, ok: true });
      return {
        rawText: result.text,
        providerUsed: step.id,
        modelUsed: result.model || step.defaultModel,
        attempts,
      };
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      attempts.push({
        provider: step.id,
        model: step.defaultModel,
        ok: false,
        reason: reason.slice(0, 240),
      });
      console.warn(`[AI Provider Fallback] ${step.id} (${step.defaultModel}) failed: ${reason}`);
    }
  }

  throw new AllAiProvidersFailedError(attempts);
}

/** Returns public-safe configuration status (booleans & model names only; never exposes secret keys). */
export function getConfiguredAiProvidersHealth() {
  return {
    primary: {
      provider: 'gemini' as const,
      configured: env.geminiApiKeys.length > 0,
      model: env.geminiModel,
      fallbackModel: env.geminiFallbackModel,
    },
    fallbacks: [
      {
        provider: 'claude' as const,
        configured: Boolean(env.anthropicApiKey),
        model: env.anthropicModel,
      },
      {
        provider: 'openai' as const,
        configured: Boolean(env.openaiApiKey),
        model: env.openaiModel,
      },
    ],
  };
}
