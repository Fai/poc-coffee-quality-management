import { useTranslation } from 'react-i18next';
import { Sparkles, Archive } from 'lucide-react';
import clsx from 'clsx';
import type { ClaudeSource } from '../services/claude';

interface SourceBadgeProps {
  source: ClaudeSource;
  className?: string;
}

/** Says whether an answer came from Claude just now ("live") or from the saved file ("cached"). */
export default function SourceBadge({ source, className }: SourceBadgeProps) {
  const { t } = useTranslation();
  const live = source === 'live';
  const Icon = live ? Sparkles : Archive;
  return (
    <span
      data-source={source}
      title={t(live ? 'claude.liveHint' : 'claude.cachedHint')}
      className={clsx(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        live ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-800',
        className,
      )}
    >
      <Icon size={12} aria-hidden="true" />
      {t(live ? 'claude.live' : 'claude.cached')}
    </span>
  );
}
