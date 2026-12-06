'use client';

import { Check, Copy, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { AiScamAssessment } from '@/shared/types/scan';

interface ActionGuidanceProps {
  assessment: AiScamAssessment;
}

export function ActionGuidance({ assessment }: ActionGuidanceProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopySummary(): Promise<void> {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    const lines = [
      `AI Scam Shield Verdict: ${assessment.verdict.toUpperCase()} (${assessment.riskScore}/100) — ${assessment.category}`,
      assessment.summary,
      '',
      'Safe Next Steps:',
      ...assessment.safeNextSteps.map((s, i) => `${i + 1}. ${s.action}`),
    ];
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <section
      aria-label="Actionable safety guidance"
      className="rounded-2xl border border-slate-200 bg-shield-surface p-5 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-shield-primary" aria-hidden="true" />
          <h2 className="text-lg font-bold text-shield-ink">What You Should Do</h2>
        </div>
        <button
          type="button"
          onClick={() => void handleCopySummary()}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-shield-bg px-3 py-1.5 text-xs font-semibold text-shield-ink transition hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shield-primary focus-visible:ring-offset-2"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-shield-safe" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{copied ? 'Summary Copied' : 'Copy Safety Summary'}</span>
        </button>
      </div>

      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-shield-primary">
          Before You Act
        </h3>
        <ol className="mt-2.5 space-y-2.5">
          {assessment.safeNextSteps.map((step, idx) => (
            <li
              key={`safe-${idx}`}
              className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5"
            >
              <p className="text-sm font-semibold text-shield-ink">
                {idx + 1}. {step.action}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-shield-muted">
                <strong className="text-shield-ink">Why:</strong> {step.why}
              </p>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-5 border-t border-slate-200 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-shield-danger">
          Already Clicked or Shared Info?
        </h3>
        <ol className="mt-2.5 space-y-2.5">
          {assessment.ifAlreadyEngaged.map((step, idx) => (
            <li
              key={`recovery-${idx}`}
              className="rounded-xl border border-red-100 bg-red-50/50 p-3.5"
            >
              <p className="text-sm font-semibold text-shield-ink">
                {idx + 1}. {step.action}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-shield-muted">
                <strong className="text-shield-ink">Why:</strong> {step.why}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
