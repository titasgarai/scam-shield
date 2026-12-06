'use client';

import { Sparkles } from 'lucide-react';
import { SCAM_PRESETS, type ScamPreset } from '@/frontend/constants/presets';

interface PresetBarProps {
  disabled: boolean;
  onSelect: (preset: ScamPreset) => void;
}

export function PresetBar({ disabled, onSelect }: PresetBarProps) {
  return (
    <section
      aria-label="Quick test examples"
      className="rounded-xl border border-slate-200 bg-shield-surface p-4 shadow-sm"
    >
      <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-shield-muted">
        <Sparkles className="h-4 w-4 text-shield-primary" aria-hidden="true" />
        <span>Quick Test Presets · 3 Real Scam Patterns + 1 Safe Control</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {SCAM_PRESETS.map((preset) => {
          const isSafe = preset.tag === 'Safe Control';
          return (
            <button
              key={preset.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(preset)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-shield-bg px-3.5 py-2 text-sm font-medium text-shield-ink transition hover:border-shield-primary hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shield-primary focus-visible:ring-offset-2"
            >
              <span>{preset.label}</span>
              <span
                className={
                  isSafe
                    ? 'rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-semibold text-shield-safe'
                    : 'rounded bg-red-100 px-1.5 py-0.5 text-xs font-semibold text-shield-danger'
                }
              >
                {isSafe ? 'Safe' : 'Scam'}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
