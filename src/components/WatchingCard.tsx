'use client';

import { Clock } from 'lucide-react';
import Avatar from './Avatar';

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

interface WatchingCardProps {
  name: string | null;
  displayName: string | null;
  role: string | null;
  company: string | null;
  goalAlignmentScore: number | null;
  addedAt: string;
}

export default function WatchingCard({ name, displayName, role, company, goalAlignmentScore, addedAt }: WatchingCardProps) {
  const namepart = name || displayName;
  const label = namepart
    ? `${namepart} — ${[role, company].filter(Boolean).join(' at ')}`
    : [role, company].filter(Boolean).join(' at ') || 'Unknown contact';

  const avatarName = displayName || role || company || '?';

  return (
    <div className="flex items-center gap-3 rounded-lg border border-zinc-800/60 bg-zinc-900/30 px-4 py-3">
      <Avatar name={avatarName} size="sm" />
      <div className="flex flex-col min-w-0 flex-1">
        <span className="text-zinc-300 font-medium text-sm truncate">{label}</span>
      </div>
      {goalAlignmentScore != null && (
        <span className="text-xs font-medium tabular-nums text-zinc-500">
          {goalAlignmentScore}%
        </span>
      )}
      <span className="inline-flex items-center gap-1 text-zinc-600 text-xs shrink-0">
        <Clock className="h-3 w-3" />
        {timeAgo(addedAt)}
      </span>
    </div>
  );
}
