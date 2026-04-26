'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Loader2, ArrowUpDown, Eye } from 'lucide-react';
import Card from './Card';
import WatchingCard from './WatchingCard';

interface TriggerData {
  id: string;
  trigger_type: string;
  trigger_text: string;
  severity: number;
}

interface ActionWithContact {
  id: string;
  priority: 'high' | 'medium' | 'low';
  why_matters: string;
  best_angle: string;
  suggested_message: string;
  created_at: string;
  triggers: TriggerData | null;
  contacts: {
    id: string;
    name: string;
    display_name: string;
    role: string | null;
    company: string | null;
    goal_alignment_score: number | null;
    added_at: string;
    pipeline_stage: 'outreach' | 'connected' | 'meeting' | 'diligence' | 'closed';
    pipeline_outcome: 'committed' | 'passed' | null;
  };
}

interface WatchingContact {
  id: string;
  name: string | null;
  display_name: string | null;
  role: string | null;
  company: string | null;
  goal_alignment_score: number | null;
  added_at: string;
}

type Tab = 'high' | 'medium' | 'low';
type SortBy = 'recent' | 'match';

const LOADING_STAGES = [
  'Extracting profile data…',
  'Reasoning about fit…',
  'Drafting your message…',
];

const TAB_CONFIG: { key: Tab; label: string; color: string; activeColor: string }[] = [
  { key: 'high', label: 'High', color: 'text-zinc-500 hover:text-zinc-300', activeColor: 'text-orange-400 border-b-2 border-orange-400' },
  { key: 'medium', label: 'Medium', color: 'text-zinc-500 hover:text-zinc-300', activeColor: 'text-zinc-200 border-b-2 border-zinc-400' },
  { key: 'low', label: 'Low', color: 'text-zinc-500 hover:text-zinc-300', activeColor: 'text-zinc-400 border-b-2 border-zinc-600' },
];

export default function Dashboard() {
  const [actions, setActions] = useState<ActionWithContact[]>([]);
  const [watching, setWatching] = useState<WatchingContact[]>([]);
  const [profileText, setProfileText] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('high');
  const [sortBy, setSortBy] = useState<SortBy>('recent');

  const fetchData = useCallback(async () => {
    const res = await fetch('/api/contacts');
    const data = await res.json();
    if (data.ok) {
      setActions(data.active ?? []);
      const sorted = [...(data.watching ?? [])].sort(
        (a: WatchingContact, b: WatchingContact) =>
          (b.goal_alignment_score ?? 0) - (a.goal_alignment_score ?? 0),
      );
      setWatching(sorted);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!loading) return;
    setLoadingStage(0);
    const t1 = setTimeout(() => setLoadingStage(1), 2000);
    const t2 = setTimeout(() => setLoadingStage(2), 4000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [loading]);

  const handleActivate = async () => {
    if (!profileText.trim() || loading) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawProfileText: profileText.trim() }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Ingestion failed');
      setProfileText('');
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const counts = useMemo(() => {
    const c = { high: 0, medium: 0, low: 0 };
    actions.forEach((a) => { c[a.priority]++; });
    return c;
  }, [actions]);

  const filtered = useMemo(() => {
    const tabActions = actions.filter((a) => a.priority === activeTab);
    return tabActions.sort((a, b) => {
      if (sortBy === 'match') {
        const sa = a.contacts.goal_alignment_score ?? 0;
        const sb = b.contacts.goal_alignment_score ?? 0;
        return sb - sa;
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [actions, activeTab, sortBy]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <img
              src="/loopp_lockup.png"
              alt="Loopp"
              className="h-8"
            />
            <p className="text-zinc-500 text-sm mt-1">
              Close the loop on your network.
            </p>
          </div>
          <span className="inline-flex items-center rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs font-medium text-orange-400">
            Goal: Raise funding
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <label
            htmlFor="profile-input"
            className="block text-sm font-medium text-zinc-400 mb-2"
          >
            Paste a LinkedIn profile
          </label>
          <textarea
            id="profile-input"
            value={profileText}
            onChange={(e) => setProfileText(e.target.value)}
            placeholder="Copy someone's LinkedIn About section, experience, or full profile text and paste it here…"
            rows={5}
            className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:border-orange-500/50 focus:outline-none focus:ring-1 focus:ring-orange-500/50 resize-none"
            disabled={loading}
          />
          {error && (
            <p className="mt-2 text-sm text-red-400">{error}</p>
          )}
          <button
            onClick={handleActivate}
            disabled={!profileText.trim() || loading}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-400 active:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {LOADING_STAGES[loadingStage]}
              </>
            ) : (
              'Activate'
            )}
          </button>
        </div>

        {/* Zone 1: Active Opportunities */}
        <div className="mt-10">
          <h2 className="text-lg font-semibold text-zinc-100 mb-1">Active opportunities</h2>
          <p className="text-sm text-zinc-500 mb-4">
            Contacts with triggers or briefs ready to act on
          </p>

          <div className="flex items-center justify-between mb-1">
            <div className="flex gap-1">
              {TAB_CONFIG.map(({ key, label, color, activeColor }) => (
                <button
                  key={key}
                  onClick={() => setActiveTab(key)}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${
                    activeTab === key ? activeColor : color
                  }`}
                >
                  {label}
                  {counts[key] > 0 && (
                    <span className="ml-1.5 text-xs opacity-60">{counts[key]}</span>
                  )}
                </button>
              ))}
            </div>
            <button
              onClick={() => setSortBy(sortBy === 'recent' ? 'match' : 'recent')}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              <ArrowUpDown className="h-3 w-3" />
              {sortBy === 'recent' ? 'Recent' : 'Match %'}
            </button>
          </div>

          <div className="border-t border-zinc-800 pt-4" />

          {loading && actions.length === 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center animate-pulse">
              <Loader2 className="h-6 w-6 animate-spin text-orange-500 mx-auto" />
              <p className="mt-3 text-zinc-400 text-sm">
                {LOADING_STAGES[loadingStage]}
              </p>
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-8 text-center">
              <p className="text-zinc-500">
                {actions.length === 0
                  ? 'No active opportunities yet. Paste a profile above or run the surfacing pass.'
                  : `No ${activeTab} priority contacts.`}
              </p>
            </div>
          )}

          <div className="space-y-4">
            {loading && actions.length > 0 && (
              <div className="rounded-xl border border-orange-500/20 bg-zinc-900/50 p-6 text-center animate-pulse">
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
                  <span className="text-sm text-zinc-400">
                    {LOADING_STAGES[loadingStage]}
                  </span>
                </div>
              </div>
            )}
            {filtered.map((action) => (
              <Card
                key={action.id}
                name={action.contacts.name}
                displayName={action.contacts.display_name}
                role={action.contacts.role}
                company={action.contacts.company}
                priority={action.priority}
                whyMatters={action.why_matters}
                bestAngle={action.best_angle}
                suggestedMessage={action.suggested_message}
                goalAlignmentScore={action.contacts.goal_alignment_score}
                addedAt={action.contacts.added_at}
                pipelineStage={action.contacts.pipeline_stage ?? 'outreach'}
                pipelineOutcome={action.contacts.pipeline_outcome ?? null}
                trigger={action.triggers ? {
                  trigger_type: action.triggers.trigger_type,
                  trigger_text: action.triggers.trigger_text,
                  severity: action.triggers.severity,
                } : null}
              />
            ))}
          </div>
        </div>

        {/* Zone 2: Watching */}
        <div className="mt-12">
          <div className="flex items-center gap-2 mb-1">
            <Eye className="h-4 w-4 text-zinc-500" />
            <h2 className="text-lg font-semibold text-zinc-100">Watching</h2>
            <span className="text-xs text-zinc-600">{watching.length}</span>
          </div>
          <p className="text-sm text-zinc-500 mb-4">
            In your network — no active trigger yet
          </p>

          {watching.length === 0 ? (
            <div className="rounded-xl border border-zinc-800/60 bg-zinc-900/30 p-6 text-center">
              <p className="text-zinc-600 text-sm">All contacts have active opportunities.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {watching.map((contact) => (
                <WatchingCard
                  key={contact.id}
                  name={contact.name}
                  displayName={contact.display_name}
                  role={contact.role}
                  company={contact.company}
                  goalAlignmentScore={contact.goal_alignment_score}
                  addedAt={contact.added_at}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
