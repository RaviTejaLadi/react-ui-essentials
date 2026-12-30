import { forwardRef, useEffect, useState, type HTMLAttributes } from 'react';
import { cn } from '@/utils';

interface WaveformProps extends HTMLAttributes<HTMLDivElement> {
  /** Normalized amplitude bars in `[0, 1]`. */
  peaks?: number[];
  /** Optional audio URL decoded via Web Audio API when `peaks` are not provided. */
  audioUrl?: string;
  /** Controlled playback progress in `[0, 1]`. @default 0 */
  progress?: number;
  /** Callback fired when the user clicks or uses Arrow keys to scrub. */
  onSeek?: (progress: number) => void;
  /** Waveform height in px. @default 56 */
  height?: number;
  /** Active bar fill color. @default 'var(--primary)' */
  color?: string;
  /** Number of bars sampled when decoding audio. @default 48 */
  barCount?: number;
}

const DEFAULT_PEAKS = [
  0.22, 0.38, 0.55, 0.72, 0.45, 0.68, 0.9, 0.62, 0.4, 0.52, 0.85, 0.76, 0.34,
  0.48, 0.66, 0.94, 0.7, 0.42, 0.58, 0.79, 0.5, 0.35, 0.61, 0.82, 0.64, 0.37,
  0.46, 0.74, 0.88, 0.56, 0.31, 0.49, 0.69, 0.77, 0.44, 0.28,
];

/**
 * Interactive SVG audio Waveform with progress scrubbing via pointer click or Arrow keys,
 * plus optional Web Audio API peak decoding from an `audioUrl`.
 */
const Waveform = forwardRef<HTMLDivElement, WaveformProps>(
  (
    {
      className,
      peaks: peaksProp,
      audioUrl,
      progress = 0,
      onSeek,
      height = 56,
      color = 'var(--primary)',
      barCount = 48,
      'aria-label': ariaLabel = 'Audio waveform',
      ...rest
    },
    ref
  ) => {
    const [decodedPeaks, setDecodedPeaks] = useState<number[] | null>(null);
    const bars = peaksProp ?? decodedPeaks ?? DEFAULT_PEAKS;
    const clamped = Math.max(0, Math.min(1, progress));

    useEffect(() => {
      if (peaksProp || !audioUrl || typeof window === 'undefined') return;
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      let cancelled = false;
      const ctx = new AudioCtx();

      fetch(audioUrl)
        .then((res) => res.arrayBuffer())
        .then((buf) => ctx.decodeAudioData(buf))
        .then((audio) => {
          if (cancelled) return;
          const raw = audio.getChannelData(0);
          const blockSize = Math.max(1, Math.floor(raw.length / barCount));
          const sampled: number[] = [];
          let max = 0.01;
          for (let i = 0; i < barCount; i++) {
            let sum = 0;
            const start = i * blockSize;
            for (let j = 0; j < blockSize; j++) {
              sum += Math.abs(raw[start + j] ?? 0);
            }
            const avg = sum / blockSize;
            if (avg > max) max = avg;
            sampled.push(avg);
          }
          setDecodedPeaks(sampled.map((v) => Math.max(0.1, v / max)));
        })
        .catch(() => {
          // Keep default fallback peaks on decode/CORS errors
        })
        .finally(() => {
          ctx.close?.().catch(() => {});
        });

      return () => {
        cancelled = true;
      };
    }, [peaksProp, audioUrl, barCount]);

    const pct = Math.round(clamped * 100);

    return (
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label={ariaLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        style={{ height }}
        onClick={(e) => {
          if (!onSeek) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(
            0,
            Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width))
          );
          onSeek(ratio);
        }}
        onKeyDown={(e) => {
          if (!onSeek) return;
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            onSeek(Math.min(1, clamped + 0.05));
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            onSeek(Math.max(0, clamped - 0.05));
          }
        }}
        className={cn(
          'win-ui',
          'flex w-full cursor-pointer items-center gap-[3px] rounded-md px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45',
          className
        )}
        {...rest}
      >
        {bars.map((peak, idx) => {
          const barRatio = idx / Math.max(1, bars.length);
          const active = barRatio <= clamped;
          const barHeight = Math.max(
            12,
            Math.round(Math.min(1, Math.max(0.08, peak)) * 100)
          );
          return (
            <span
              key={idx}
              aria-hidden="true"
              style={{
                height: `${barHeight}%`,
                backgroundColor: active ? color : undefined,
              }}
              className={cn(
                'flex-1 rounded-full transition-colors duration-100',
                !active && 'bg-muted-foreground/30'
              )}
            />
          );
        })}
      </div>
    );
  }
);

Waveform.displayName = 'Waveform';

export { Waveform };
export type { WaveformProps };
