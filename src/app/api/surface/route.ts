import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { generateBrief, type ExtractedContact, type TriggerContext } from '@/lib/agent';

export const dynamic = 'force-dynamic';
export const maxDuration = 120;

export async function POST() {
  try {
    const { data: triggers, error: trigErr } = await supabase
      .from('triggers')
      .select('*, contacts:contact_id(*)')
      .eq('surfaced', false)
      .order('severity', { ascending: false });

    if (trigErr) throw trigErr;
    if (!triggers || triggers.length === 0) {
      return NextResponse.json({ ok: true, surfaced: 0, message: 'No unsurfaced triggers' });
    }

    const results: { contact_id: string; action_id: string; trigger_id: string }[] = [];
    const errors: { trigger_id: string; error: string }[] = [];

    for (const trigger of triggers) {
      const contact = trigger.contacts;
      if (!contact?.structured_json) {
        errors.push({ trigger_id: trigger.id, error: 'Contact missing structured_json' });
        continue;
      }

      try {
        const structured = contact.structured_json as ExtractedContact;
        const triggerCtx: TriggerContext = {
          trigger_type: trigger.trigger_type,
          trigger_text: trigger.trigger_text,
          severity: trigger.severity,
        };

        const brief = await generateBrief(structured, 'raise_funding', triggerCtx);

        const { data: action, error: actionErr } = await supabase
          .from('actions')
          .insert({
            contact_id: contact.id,
            trigger_id: trigger.id,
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

        await supabase
          .from('triggers')
          .update({ surfaced: true })
          .eq('id', trigger.id);

        if (brief.goal_alignment_score !== undefined) {
          await supabase
            .from('contacts')
            .update({ goal_alignment_score: brief.goal_alignment_score })
            .eq('id', contact.id);
        }

        results.push({
          contact_id: contact.id,
          action_id: action.id,
          trigger_id: trigger.id,
        });
      } catch (err) {
        errors.push({
          trigger_id: trigger.id,
          error: err instanceof Error ? err.message : 'Unknown error',
        });
      }
    }

    return NextResponse.json({
      ok: true,
      surfaced: results.length,
      failed: errors.length,
      results,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
