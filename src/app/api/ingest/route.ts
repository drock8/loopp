import { NextRequest, NextResponse } from 'next/server';
import { extractContact, generateBrief } from '@/lib/agent';
import { supabase } from '@/lib/supabase';

function toInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + '.')
    .join('');
}

export async function POST(req: NextRequest) {
  try {
    const { rawProfileText } = await req.json();

    if (!rawProfileText || typeof rawProfileText !== 'string') {
      return NextResponse.json(
        { ok: false, error: 'rawProfileText is required' },
        { status: 400 },
      );
    }

    const structured = await extractContact(rawProfileText);
    const brief = await generateBrief(structured, 'raise_funding');

    const { data: contact, error: contactErr } = await supabase
      .from('contacts')
      .insert({
        name: structured.name,
        role: structured.role,
        company: structured.company,
        raw_profile_text: rawProfileText,
        structured_json: structured,
        user_goal: 'raise_funding',
        goal_alignment_score: brief.goal_alignment_score,
        display_name: toInitials(structured.name),
        pipeline_stage: 'outreach',
      })
      .select()
      .single();

    if (contactErr) throw contactErr;

    const { data: action, error: actionErr } = await supabase
      .from('actions')
      .insert({
        contact_id: contact.id,
        priority: brief.priority,
        why_matters: brief.why_matters,
        best_angle: brief.best_angle,
        suggested_message: brief.suggested_message,
        model_used: brief.model,
        status: 'pending',
      })
      .select()
      .single();

    if (actionErr) throw actionErr;

    return NextResponse.json({
      ok: true,
      contact_id: contact.id,
      action_id: action.id,
      contact,
      action,
    });
  } catch (error) {
    console.error('Ingest failed:', error);
    const message =
      error instanceof Error
        ? error.message
        : typeof error === 'object' && error !== null && 'message' in error
          ? String((error as { message: unknown }).message)
          : 'Unknown error';
    return NextResponse.json(
      { ok: false, error: message },
      { status: 500 },
    );
  }
}
