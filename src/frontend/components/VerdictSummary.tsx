'use client';

import { AlertTriangle, Clock, Link2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ScanResponse, VerdictLevel } from '@/shared/types/scan';

interface VerdictStyle {
  label: string;
  container: string;
  badge: string;
  bar: string;
  Icon: typeof ShieldCheck;
}

const VERDICT_STYLES: Record<VerdictLevel, VerdictStyle> = {
  safe: {
    label: 'Likely Safe',
    container: 'border-emerald-200 bg-emerald-50/70',
    badge: 'bg-emerald-100 text-shield-safe border-emerald-300',
    bar: 'bg-shield-safe',
    Icon: ShieldCheck,
  },
  suspicious: {
    label: 'Suspicious — Verify First',
    container: 'border-amber-200 bg-amber-50/70',
    badge: 'bg-amber-100 text-shield-warn border-amber-300',
    bar: 'bg-shield-warn',
    Icon: AlertTriangle,
  },
  high_risk: {
    label: 'High Risk — Likely Scam',
    container: 'border-red-200 bg-red-50/70',
    badge: 'bg-red-100 text-shield-danger border-red-300',
    bar: 'bg-shield-danger',
    Icon: ShieldAlert,
  },
};

interface VerdictSummaryProps {
  data: ScanResponse;
}

export function VerdictSummary({ data }: VerdictSummaryProps) {
  const { assessment, forensics } = data;
  const style = VERDICT_STYLES[assessment.verdict];
  const { Icon } = style;
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    sectionRef.current?.focus();
  }, [data.analyzedAt]);

  return (
    <section
      ref={sectionRef}
      tabIndex={-1}
      aria-label="Threat assessment summary"
      className={`rounded-2xl border p-5 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-shield-primary focus-visible:ring-offset-2 sm:p-6 ${style.container}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold ${style.badge}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{style.label}</span>
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-shield-ink shadow-sm">
              {assessment.category}
            </span>
            {data.analysisMode === 'deterministic_fallback' && (
              <span className="rounded-full border border-slate-300 bg-white px-2.5 py-0.5 text-xs font-semibold text-shield-muted">
                Forensic Fallback Mode
              </span>
            )}
          </div>
          <p className="max-w-3xl text-base leading-relaxed text-shield-ink">
            {assessment.summary}
          </p>
        </div>

        <div className="min-w-[130px] rounded-xl border border-slate-200 bg-white p-3 text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-shield-muted">
            Risk Score
          </p>
          <p className="mt-1 text-3xl font-extrabold text-shield-ink">
            {assessment.riskScore}
            <span className="text-sm font-medium text-shield-muted">/100</span>
          </p>
          <div
            role="progressbar"
            aria-label={`Risk score: ${assessment.riskScore} out of 100 — ${style.label}`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={assessment.riskScore}
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200"
          >
            <div className={`h-full ${style.bar}`} style={{ width: `${assessment.riskScore}%` }} />
          </div>
        </div>
      </div>

      {assessment.tactics.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-shield-muted">
            Tactics Detected:
          </span>
          {assessment.tactics.map((tactic) => (
            <span
              key={tactic}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-shield-ink"
            >
              {tactic}
            </span>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-200/80 pt-4 text-xs text-shield-muted">
        <span className="font-semibold text-shield-ink">
          Forensic Engine Score: {forensics.deterministicScore}/100
        </span>
        {forensics.extractedUrls.map((urlItem) => (
          <span
            key={urlItem.url}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-shield-ink"
          >
            <Link2 className="h-3.5 w-3.5 text-shield-accent" aria-hidden="true" />
            <span>{urlItem.hostname}</span>
            <Clock className="ml-1 h-3.5 w-3.5 text-shield-muted" aria-hidden="true" />
            <span>
              {urlItem.domainAgeDays !== null
                ? `${urlItem.domainAgeDays}d old`
                : 'Age unknown'}
            </span>
          </span>
        ))}
      </div>
    </section>
  );
}
