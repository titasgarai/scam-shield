'use client';

import { useCallback, useRef, useState } from 'react';
import type { ScamPreset } from '@/frontend/constants/presets';
import type { InputChannel, ScanResponse } from '@/shared/types/scan';

interface ScanOverride {
  channel: InputChannel;
  content: string;
  senderOrUrl?: string;
}

interface UseScamScanReturn {
  channel: InputChannel;
  content: string;
  senderOrUrl: string;
  result: ScanResponse | null;
  error: string | null;
  isLoading: boolean;
  setChannel: (channel: InputChannel) => void;
  setContent: (value: string) => void;
  setSenderOrUrl: (value: string) => void;
  analyze: (override?: ScanOverride) => Promise<void>;
  applyPreset: (preset: ScamPreset) => void;
  reset: () => void;
}

/**
 * Manages scanner form state, AbortController lifecycle, API communication,
 * and clean error/result state resets.
 */
export function useScamScan(): UseScamScanReturn {
  const [channel, setChannel] = useState<InputChannel>('message');
  const [content, setContent] = useState('');
  const [senderOrUrl, setSenderOrUrl] = useState('');
  const [result, setResult] = useState<ScanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const analyze = useCallback(
    async (override?: ScanOverride) => {
      const payload = override ?? {
        channel,
        content,
        senderOrUrl: senderOrUrl.trim() || undefined,
      };

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      setError(null);
      setResult(null);

      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });

        const data = (await response.json()) as ScanResponse & { error?: string };
        if (!response.ok) {
          setError(data.error ?? 'Unable to analyze this content. Please try again.');
          return;
        }
        setResult(data);
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') return;
        setError('Network error while contacting the scanner. Please try again.');
      } finally {
        if (abortRef.current === controller) {
          setIsLoading(false);
        }
      }
    },
    [channel, content, senderOrUrl]
  );

  const applyPreset = useCallback(
    (preset: ScamPreset) => {
      setChannel(preset.channel);
      setSenderOrUrl(preset.senderOrUrl);
      setContent(preset.content);
      void analyze({
        channel: preset.channel,
        content: preset.content,
        senderOrUrl: preset.senderOrUrl,
      });
    },
    [analyze]
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setContent('');
    setSenderOrUrl('');
    setResult(null);
    setError(null);
    setIsLoading(false);
  }, []);

  return {
    channel,
    content,
    senderOrUrl,
    result,
    error,
    isLoading,
    setChannel,
    setContent,
    setSenderOrUrl,
    analyze,
    applyPreset,
    reset,
  };
}
