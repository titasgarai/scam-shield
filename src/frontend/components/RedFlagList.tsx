import { AlertTriangle, ShieldCheck } from 'lucide-react';
import type { ForensicSummary, RedFlagEvidence, RiskSeverity } from '@/shared/types/scan';

const SEVERITY_STYLE: Record<RiskSeverity, string> = {
  high: 'bg-red-100 text-shield-danger border-red-200',
  medium: 'bg-amber-100 text-shield-warn border-amber-200',
  low: 'bg-slate-100 text-shield-muted border-slate-200',
};

interface RedFlagListProps {
  redFlags: RedFlagEvidence[];
  forensics: ForensicSummary;
}

export function RedFlagList({ redFlags, forensics }: RedFlagListProps) {
  return (
    <section
      aria-label="Why this content appears risky"
      className="rounded-2xl border border-slate-200 bg-shield-surface p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 text-shield-warn" aria-hidden="true" />
        <h2 className="text-lg font-bold text-shield-ink">Evidence & Red Flags</h2>
      </div>

      {redFlags.length === 0 ? (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-shield-safe">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p className="leading-relaxed">
            No high-risk scam patterns or deceptive links were detected in this content. Still
            verify sensitive requests through official apps or bookmarks.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {redFlags.map((flag, idx) => (
            <li
              key={`${flag.quote}-${idx}`}
              className="rounded-xl border border-slate-200 bg-shield-bg p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <code className="break-all rounded bg-white px-2 py-1 font-mono text-xs font-semibold text-shield-ink shadow-sm">
                  “{flag.quote}”
                </code>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${SEVERITY_STYLE[flag.severity]}`}
                >
                  {flag.severity}
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-shield-ink">{flag.reason}</p>
            </li>
          ))}
        </ul>
      )}

      {forensics.signals.length > 0 && (
        <div className="mt-5 border-t border-slate-200 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-shield-muted">
            Deterministic Signals Matched ({forensics.signals.length})
          </h3>
          <ul className="mt-2 space-y-2">
            {forensics.signals.map((signal) => (
              <li key={signal.code} className="text-xs leading-relaxed text-shield-muted">
                <span className="font-semibold text-shield-ink">{signal.label}:</span>{' '}
                {signal.detail}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
