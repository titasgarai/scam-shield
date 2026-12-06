'use client';

import { RotateCcw, Search } from 'lucide-react';
import { useId, useRef, type FormEvent, type KeyboardEvent } from 'react';
import { CHANNELS } from '@/frontend/constants/presets';
import type { InputChannel } from '@/shared/types/scan';

const MAX_CONTENT_CHARS = 4000;

interface ScannerFormProps {
  channel: InputChannel;
  content: string;
  senderOrUrl: string;
  isLoading: boolean;
  onChannelChange: (channel: InputChannel) => void;
  onContentChange: (value: string) => void;
  onSenderOrUrlChange: (value: string) => void;
  onSubmit: () => void;
  onReset: () => void;
}

function getNextTabIndex(key: string, current: number, total: number): number | null {
  if (key === 'ArrowRight') return (current + 1) % total;
  if (key === 'ArrowLeft') return (current - 1 + total) % total;
  if (key === 'Home') return 0;
  if (key === 'End') return total - 1;
  return null;
}

export function ScannerForm({
  channel,
  content,
  senderOrUrl,
  isLoading,
  onChannelChange,
  onContentChange,
  onSenderOrUrlChange,
  onSubmit,
  onReset,
}: ScannerFormProps) {
  const baseId = useId();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeMeta = CHANNELS.find((item) => item.id === channel) ?? CHANNELS[0];

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number): void {
    const nextIdx = getNextTabIndex(event.key, index, CHANNELS.length);
    if (nextIdx === null) return;
    event.preventDefault();
    onChannelChange(CHANNELS[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onSubmit();
  }

  const senderInputId = `${baseId}-sender`;
  const contentInputId = `${baseId}-content`;
  const panelId = `${baseId}-panel`;

  return (
    <form
      onSubmit={handleFormSubmit}
      className="rounded-2xl border border-slate-200 bg-shield-surface p-5 shadow-sm sm:p-6"
    >
      <div
        role="tablist"
        aria-label="Content channel type"
        className="grid grid-cols-2 gap-2 border-b border-slate-200 pb-4 sm:grid-cols-4"
      >
        {CHANNELS.map((item, idx) => {
          const isSelected = item.id === channel;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              id={`${baseId}-tab-${item.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onChannelChange(item.id)}
              onKeyDown={(event) => handleTabKeyDown(event, idx)}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shield-primary focus-visible:ring-offset-2 ${
                isSelected
                  ? 'bg-shield-primary text-white shadow-sm'
                  : 'bg-shield-bg text-shield-ink hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${channel}`}
        className="mt-5 space-y-4"
      >
        <div>
          <label htmlFor={senderInputId} className="block text-sm font-semibold text-shield-ink">
            {activeMeta.senderLabel}
          </label>
          <input
            id={senderInputId}
            type="text"
            value={senderOrUrl}
            onChange={(e) => onSenderOrUrlChange(e.target.value)}
            placeholder={activeMeta.senderPlaceholder}
            maxLength={500}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-shield-ink placeholder:font-sans placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shield-primary focus-visible:ring-offset-1"
          />
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor={contentInputId} className="block text-sm font-semibold text-shield-ink">
              {activeMeta.contentLabel}
            </label>
            <span className="text-xs text-shield-muted">
              {content.length} / {MAX_CONTENT_CHARS}
            </span>
          </div>
          <textarea
            id={contentInputId}
            rows={5}
            required
            minLength={5}
            maxLength={MAX_CONTENT_CHARS}
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            placeholder={activeMeta.contentPlaceholder}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-shield-ink placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shield-primary focus-visible:ring-offset-1"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={onReset}
            disabled={isLoading && !content}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-shield-muted transition hover:bg-slate-100 hover:text-shield-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shield-primary focus-visible:ring-offset-2"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Clear</span>
          </button>

          <button
            type="submit"
            disabled={isLoading || content.trim().length < 5}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-shield-primary px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-shield-primary focus-visible:ring-offset-2"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{isLoading ? 'Analyzing Threat...' : 'Analyze Threat'}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
