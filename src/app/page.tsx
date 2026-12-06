'use client';

import { Lock, Shield } from 'lucide-react';
import { ActionGuidance } from '@/frontend/components/ActionGuidance';
import { RedFlagList } from '@/frontend/components/RedFlagList';
import { ScannerForm } from '@/frontend/components/ScannerForm';
import { AlertBanner } from '@/frontend/components/shared/AlertBanner';
import { PresetBar } from '@/frontend/components/shared/PresetBar';
import { VerdictSummary } from '@/frontend/components/VerdictSummary';
import { useScamScan } from '@/frontend/hooks/useScamScan';

export default function HomePage() {
  const scan = useScamScan();

  return (
    <div className="min-h-screen bg-shield-bg text-shield-ink">
      <header className="border-b border-slate-200 bg-shield-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-shield-primary text-white shadow-sm">
              <Shield className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-shield-primary">
                Detect · Explain · Prevent
              </p>
              <h1 className="text-2xl font-extrabold tracking-tight text-shield-ink">
                AI Scam Shield
              </h1>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-shield-bg px-3.5 py-1.5 text-xs font-semibold text-shield-muted">
            <Lock className="h-3.5 w-3.5 text-shield-primary" aria-hidden="true" />
            <span>Stateless Analysis · Zero Messages Stored</span>
          </div>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <section className="space-y-2">
          <h2 className="text-xl font-bold text-shield-ink sm:text-2xl">
            Think Before You Click
          </h2>
          <p className="max-w-3xl text-sm leading-relaxed text-shield-muted sm:text-base">
            Paste any suspicious SMS, email, website link, or offer. AI Scam Shield combines
            deterministic URL & RDAP domain-age forensics with Gemini 3.5 Flash-Lite to explain
            exactly why content appears risky and what to do next.
          </p>
        </section>

        <PresetBar disabled={scan.isLoading} onSelect={scan.applyPreset} />

        <ScannerForm
          channel={scan.channel}
          content={scan.content}
          senderOrUrl={scan.senderOrUrl}
          isLoading={scan.isLoading}
          onChannelChange={scan.setChannel}
          onContentChange={scan.setContent}
          onSenderOrUrlChange={scan.setSenderOrUrl}
          onSubmit={() => void scan.analyze()}
          onReset={scan.reset}
        />

        {scan.error && <AlertBanner message={scan.error} />}

        <div aria-live="polite" aria-busy={scan.isLoading} className="space-y-6">
          {scan.isLoading && (
            <div className="rounded-2xl border border-slate-200 bg-shield-surface p-6 text-sm font-medium text-shield-muted shadow-sm">
              Running URL heuristics, RDAP domain-age checks, and Gemini threat synthesis...
            </div>
          )}

          {scan.result && (
            <>
              <VerdictSummary data={scan.result} />
              <div className="grid gap-6 md:grid-cols-2">
                <RedFlagList
                  redFlags={scan.result.assessment.redFlags}
                  forensics={scan.result.forensics}
                />
                <ActionGuidance assessment={scan.result.assessment} />
              </div>
            </>
          )}
        </div>
      </main>

      <footer className="mt-12 border-t border-slate-200 bg-shield-surface">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-shield-muted">
          <p>AI Scam Shield — Hybrid Forensic + Gemini 3.5 Flash-Lite Digital Safety Assistant.</p>
          <p>
            Emergency fraud reporting (India): Dial{' '}
            <strong className="text-shield-ink">1930</strong> or visit{' '}
            <strong className="text-shield-ink">cybercrime.gov.in</strong>.
          </p>
        </div>
      </footer>
    </div>
  );
}
