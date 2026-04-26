'use client';

import { useState } from 'react';
import { Copy, ExternalLink, Clock, Zap } from 'lucide-react';
import Avatar from './Avatar';

const RING_COLORS = {
  high: { stroke: '#22c55e', text: 'text-emerald-400' },
  medium: { stroke: '#f97316', text: 'text-orange-400' },
  low: { stroke: '#71717a', text: 'text-zinc-400' },
};

function MatchRing({ score, priority }: { score: number; priority: 'high' | 'medium' | 'low' }) {
  const size = 52;
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const colors = RING_COLORS[priority];

  return (
    <div className="ml-auto shrink-0 relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#27272a"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors.stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-xs font-semibold tabular-nums ${colors.text}`}>
          {score}
        </span>
      </div>
    </div>
  );
}

type PipelineStage = 'outreach' | 'connected' | 'meeting' | 'diligence' | 'closed';
type PipelineOutcome = 'committed' | 'passed' | null;

const STAGES: { key: PipelineStage; label: string }[] = [
  { key: 'outreach', label: 'Outreach' },
  { key: 'connected', label: 'Connected' },
  { key: 'meeting', label: 'Meeting' },
  { key: 'diligence', label: 'Diligence' },
  { key: 'closed', label: 'Closed' },
];

const STAGE_INDEX: Record<PipelineStage, number> = {
  outreach: 0,
  connected: 1,
  meeting: 2,
  diligence: 3,
  closed: 4,
};

function PipelineBar({ stage, outcome }: { stage: PipelineStage; outcome: PipelineOutcome }) {
  const current = STAGE_INDEX[stage];
  const isClosed = stage === 'closed';
  const isCommitted = isClosed && outcome === 'committed';
  const isPassed = isClosed && outcome === 'passed';

  return (
    <div className="flex items-center gap-1">
      {STAGES.map(({ key, label }, i) => {
        const filled = i <= current;
        const isLast = i === 4;

        let segmentColor = 'bg-zinc-800';
        if (filled) {
          if (isLast && isCommitted) segmentColor = 'bg-emerald-500';
          else if (isLast && isPassed) segmentColor = 'bg-zinc-600';
          else if (!isLast) segmentColor = 'bg-orange-500';
          else segmentColor = 'bg-orange-500';
        }

        let textColor = 'text-zinc-600';
        if (i === current) {
          if (isLast && isCommitted) textColor = 'text-emerald-400';
          else if (isLast && isPassed) textColor = 'text-zinc-500';
          else textColor = 'text-orange-400';
        } else if (filled) {
          textColor = 'text-zinc-400';
        }

        const closedLabel = isLast && isClosed
          ? (isCommitted ? 'Committed' : isPassed ? 'Passed' : label)
          : label;

        return (
          <div key={key} className="flex flex-col items-center flex-1 gap-1">
            <div className={`h-1.5 w-full rounded-full ${segmentColor} transition-colors`} />
            <span className={`text-[9px] font-medium uppercase tracking-wider ${textColor} transition-colors`}>
              {closedLabel}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diff = now - then;

  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;

  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

interface TriggerInfo {
  trigger_type: string;
  trigger_text: string;
  severity: number;
}

interface CardProps {
  name: string;
  displayName: string;
  role: string | null;
  company: string | null;
  priority: 'high' | 'medium' | 'low';
  whyMatters: string;
  bestAngle: string;
  suggestedMessage: string;
  goalAlignmentScore: number | null;
  addedAt: string;
  pipelineStage: PipelineStage;
  pipelineOutcome: PipelineOutcome;
  trigger?: TriggerInfo | null;
}

const priorityStyles = {
  high: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  medium: 'bg-zinc-700/40 text-zinc-300 border-zinc-600/30',
  low: 'bg-zinc-800/40 text-zinc-500 border-zinc-700/30',
};

const TRIGGER_LABELS: Record<string, string> = {
  funding: 'Funding event',
  job_change: 'Job change',
  product_launch: 'Product launch',
  hiring: 'Hiring signal',
  relevant_post: 'Relevant post',
  company_news: 'Company news',
};

export default function Card({
  name,
  role,
  company,
  priority,
  whyMatters,
  bestAngle,
  suggestedMessage,
  goalAlignmentScore,
  addedAt,
  pipelineStage,
  pipelineOutcome,
  trigger,
}: CardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(suggestedMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900 p-6 shadow-lg">
      <div className="flex items-center gap-3">
        <Avatar name={name} size="md" />
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-zinc-100 font-semibold text-lg tracking-tight">
              {name}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${priorityStyles[priority]}`}
            >
              {priority}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {(role || company) && (
              <span className="text-zinc-500 text-sm truncate">
                {role}
                {role && company && ' · '}
                {company}
              </span>
            )}
            <span className="inline-flex items-center gap-1 text-zinc-600 text-xs shrink-0">
              <Clock className="h-3 w-3" />
              {timeAgo(addedAt)}
            </span>
          </div>
        </div>
        {goalAlignmentScore != null && (
          <MatchRing score={goalAlignmentScore} priority={priority} />
        )}
      </div>

      <div className="mt-4">
        <PipelineBar stage={pipelineStage} outcome={pipelineOutcome} />
      </div>

      {trigger && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2.5">
          <Zap className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">
              {TRIGGER_LABELS[trigger.trigger_type] || trigger.trigger_type}
              <span className="ml-1.5 text-amber-500/60">sev {trigger.severity}/10</span>
            </span>
            <p className="mt-0.5 text-sm text-zinc-300 leading-snug">{trigger.trigger_text}</p>
          </div>
        </div>
      )}

      <p className="mt-5 text-lg text-zinc-200 italic leading-relaxed">
        <span className="not-italic mr-1.5">✨</span>
        {whyMatters}
      </p>

      <div className="mt-5">
        <span className="text-[11px] font-medium uppercase tracking-widest text-zinc-500">
          Angle
        </span>
        <p className="mt-1 text-sm text-zinc-300">{bestAngle}</p>
      </div>

      <div className="mt-5 rounded-lg border border-zinc-800 bg-zinc-950 p-4">
        <span className="text-[11px] font-medium uppercase tracking-widest text-zinc-500">
          Message
        </span>
        <p className="mt-2 text-sm text-zinc-100 leading-relaxed">
          {suggestedMessage}
        </p>
      </div>

      <div className="mt-5 flex gap-3">
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-400 active:bg-orange-600"
        >
          <Copy className="h-3.5 w-3.5" />
          {copied ? 'Copied ✓' : 'Copy Message'}
        </button>
        <a
          href="https://www.linkedin.com"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-300 transition-colors hover:bg-zinc-700 hover:text-zinc-100"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Open LinkedIn
        </a>
      </div>
    </div>
  );
}
