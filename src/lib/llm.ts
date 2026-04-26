import OpenAI from 'openai';

export const MODELS = {
  FAST: 'anthropic/claude-haiku-4.5',
  SMART: 'anthropic/claude-sonnet-4.6',
  DEEP: 'anthropic/claude-opus-4.7',
} as const;

export type ModelTier = keyof typeof MODELS;

export class LLMError extends Error {
  constructor(
    message: string,
    public model: string,
    public cause?: unknown,
  ) {
    super(message);
    this.name = 'LLMError';
  }
}

const client = new OpenAI({
  apiKey: process.env.TOKENROUTER_API_KEY,
  baseURL: 'https://api.tokenrouter.com/v1',
});

interface CallLLMParams {
  tier: ModelTier;
  systemPrompt: string;
  userPrompt: string;
  jsonMode?: boolean;
  temperature?: number;
}

interface CallLLMResult {
  text: string;
  model: string;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export async function callLLM({
  tier,
  systemPrompt,
  userPrompt,
  jsonMode = false,
  temperature = 0.7,
}: CallLLMParams): Promise<CallLLMResult> {
  const model = MODELS[tier];

  try {
    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature,
      ...(jsonMode && { response_format: { type: 'json_object' } }),
    });

    const choice = response.choices[0];
    if (!choice?.message?.content) {
      throw new LLMError('Empty response from model', model);
    }

    return {
      text: choice.message.content,
      model: response.model || model,
      usage: {
        prompt_tokens: response.usage?.prompt_tokens ?? 0,
        completion_tokens: response.usage?.completion_tokens ?? 0,
        total_tokens: response.usage?.total_tokens ?? 0,
      },
    };
  } catch (error) {
    if (error instanceof LLMError) throw error;
    console.error(`LLM call failed [${model}]:`, error);
    throw new LLMError(
      `Failed to call ${model}: ${error instanceof Error ? error.message : 'Unknown error'}`,
      model,
      error,
    );
  }
}
