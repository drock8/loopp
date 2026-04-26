import { NextResponse } from 'next/server';
import { callLLM } from '@/lib/llm';

export async function GET() {
  const start = Date.now();

  try {
    const result = await callLLM({
      tier: 'FAST',
      systemPrompt: 'You are a health check responder.',
      userPrompt: "Respond with the word 'ok'.",
      temperature: 0,
    });

    return NextResponse.json({
      ok: true,
      model: result.model,
      latency_ms: Date.now() - start,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        latency_ms: Date.now() - start,
      },
      { status: 500 },
    );
  }
}
