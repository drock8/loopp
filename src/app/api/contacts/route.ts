import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const;

export async function GET() {
  try {
    const { data: actions, error: actionsErr } = await supabase
      .from('actions')
      .select('*, contacts:contact_id(*), triggers:trigger_id(*)')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (actionsErr) throw actionsErr;

    const sortedActions = (actions ?? []).sort((a, b) => {
      const pa = PRIORITY_ORDER[a.priority as keyof typeof PRIORITY_ORDER] ?? 2;
      const pb = PRIORITY_ORDER[b.priority as keyof typeof PRIORITY_ORDER] ?? 2;
      if (pa !== pb) return pa - pb;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    const contactIdsWithActions = new Set(
      sortedActions.map((a) => a.contacts?.id).filter(Boolean),
    );

    const { data: allContacts, error: contactsErr } = await supabase
      .from('contacts')
      .select('*')
      .order('added_at', { ascending: false });

    if (contactsErr) throw contactsErr;

    const watching = (allContacts ?? []).filter(
      (c) => !contactIdsWithActions.has(c.id),
    );

    return NextResponse.json({
      ok: true,
      active: sortedActions,
      watching,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
