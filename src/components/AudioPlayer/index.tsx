import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type AudioHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import {
  AlertCircle,
  Download,
  Gauge,
  Music,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume1,
  Volume2,
  VolumeX,
} from "@/internal/icons";
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';
import { useStableId } from '@/hooks/useStableId';

/**
 * Props for the {@link AudioPlayer} component.
 */
interface AudioPlayerProps extends Omit<
  AudioHTMLAttributes<HTMLAudioElement>,
  'controls' | 'className'
> {
  /** Track title displayed in the header. */
  title?: string;
  /** Artist or creator name displayed beneath the title. */
  artist?: string;
  /** Optional album art image URL. Falls back to a sleek Windows Fluent 2 music glyph. */
  artwork?: string;
  /** Playback rate menu options. @default [0.5, 0.75, 1, 1.25, 1.5, 2] */
  playbackRates?: number[];
  /** Initial playback rate. @default 1 */
  defaultPlaybackRate?: number;
  /** Shows a download link button when `src` is defined. @default true */
  downloadable?: boolean;
  /** Optional filename attribute for the download link. */
  downloadFileName?: string;
  /** Renders a tighter layout suitable for sidebars or cards. @default false */
  compact?: boolean;
  /** Optional extra controls slot rendered alongside download/speed actions. */
  extraControls?: ReactNode;
  /** Extra classes applied to the outer audio card. */
  wrapperClassName?: string;
  /** Extra classes applied to the native `<audio>` element. */
  className?: string;
  /** Emits play state changes. */
  onPlayStateChange?: (playing: boolean) => void;
  /** Emits playback timestamp updates in seconds. */
  onTimeChange?: (currentTime: number, duration: number) => void;
}

const DEFAULT_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Sleek Windows Fluent 2 audio player card with artwork fallback, play/pause, skip ±10s,
 * seek bar, `tabular-nums` timestamps, volume & mute, speed selector, and download option.
 */
const AudioPlayer = forwardRef<HTMLAudioElement, AudioPlayerProps>(
  (
    {
      id,
      src,
      title = 'Untitled audio',
      artist,
      artwork,
      playbackRates = DEFAULT_RATES,
      defaultPlaybackRate = 1,
      downloadable = true,
      downloadFileName,
      compact = false,
      extraControls,
      wrapperClassName,
      className,
      autoPlay,
      loop,
      muted: mutedProp,
      preload = 'metadata',
      onEnded,
      onError,
      onPlayStateChange,
      onTimeChange,
      ...rest
    },
    ref
  ) => {
    const audioRef = useRef<HTMLAudioElement>(null);
    const speedMenuRef = useRef<HTMLDivElement>(null);
    const mergedAudioRef = useMergedRef(audioRef, ref);
    const autoId = useStableId('win-audio-player');
    const audioId = id ?? autoId;
    const speedMenuId = `${audioId}-speed-menu`;
    const sourceKey = src ?? '__inline__';

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(mutedProp ? 0 : 1);
    const [isMuted, setIsMuted] = useState(Boolean(mutedProp));
    const [playbackRate, setPlaybackRate] = useState(defaultPlaybackRate);
    const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
    const [artworkFailedUrl, setArtworkFailedUrl] = useState<string | null>(
      null
    );
    const [failedKey, setFailedKey] = useState<string | null>(null);

    const hasError = failedKey === sourceKey;
    const showArtwork = Boolean(artwork) && artworkFailedUrl !== artwork;
    const progressPct =
      duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

    useEffect(() => {
      if (audioRef.current) {
        audioRef.current.playbackRate = playbackRate;
      }
    }, [playbackRate]);

    useEffect(() => {
      if (!speedMenuOpen || typeof document === 'undefined') return;
      const onPointerDown = (event: MouseEvent) => {
        if (
          speedMenuRef.current &&
          !speedMenuRef.current.contains(event.target as Node)
        ) {
          setSpeedMenuOpen(false);
        }
      };
      document.addEventListener('mousedown', onPointerDown);
      return () => document.removeEventListener('mousedown', onPointerDown);
    }, [speedMenuOpen]);

    const togglePlay = useCallback(() => {
      const audio = audioRef.current;
      if (!audio || hasError) return;
      if (audio.paused || audio.ended) {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            setIsPlaying(false);
          });
        }
      } else {
        audio.pause();
      }
    }, [hasError]);

    const seekTo = useCallback(
      (seconds: number) => {
        const audio = audioRef.current;
        if (!audio) return;
        const max =
          Number.isFinite(audio.duration) && audio.duration > 0
            ? audio.duration
            : duration;
        const clamped = Math.max(0, max > 0 ? Math.min(seconds, max) : seconds);
        audio.currentTime = clamped;
        setCurrentTime(clamped);
        onTimeChange?.(clamped, max);
      },
      [duration, onTimeChange]
    );

    const handleVolumeChange = useCallback((nextVolume: number) => {
      const audio = audioRef.current;
      const clamped = Math.max(0, Math.min(1, nextVolume));
      setVolume(clamped);
      setIsMuted(clamped === 0);
      if (audio) {
        audio.volume = clamped;
        audio.muted = clamped === 0;
      }
    }, []);

    const toggleMute = useCallback(() => {
      const audio = audioRef.current;
      if (!audio) return;
      const nextMuted = !isMuted;
      setIsMuted(nextMuted);
      audio.muted = nextMuted;
      if (!nextMuted && volume === 0) {
        setVolume(0.5);
        audio.volume = 0.5;
      }
    }, [isMuted, volume]);

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key === 'Escape' && speedMenuOpen) {
        event.preventDefault();
        setSpeedMenuOpen(false);
        return;
      }
      if (event.key === ' ' && tag === 'BUTTON') return;

      switch (event.key) {
        case ' ':
          event.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          seekTo(currentTime - 10);
          break;
        case 'ArrowRight':
          event.preventDefault();
          seekTo(currentTime + 10);
          break;
        case 'm':
        case 'M':
          event.preventDefault();
          toggleMute();
          break;
        default:
          break;
      }
    };

    const VolumeIcon =
      isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

    return (
      <div
        tabIndex={0}
        role="region"
        aria-label={`Audio player: ${title}`}
        onKeyDown={handleKeyDown}
        className={cn(
          'win-ui',
          'w-full rounded-2xl border border-border/80 bg-card/95 text-card-foreground shadow-win-sm backdrop-blur-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          compact ? 'p-3' : 'p-4',
          wrapperClassName
        )}
      >
        <audio
          ref={mergedAudioRef}
          id={audioId}
          src={src}
          autoPlay={autoPlay}
          loop={loop}
          muted={isMuted}
          preload={preload}
          className={cn('hidden', className)}
          onPlay={() => {
            setIsPlaying(true);
            onPlayStateChange?.(true);
          }}
          onPause={() => {
            setIsPlaying(false);
            onPlayStateChange?.(false);
          }}
          onEnded={(event) => {
            setIsPlaying(false);
            onPlayStateChange?.(false);
            onEnded?.(event);
          }}
          onLoadedMetadata={(event) => {
            const audio = event.currentTarget;
            setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
            audio.playbackRate = playbackRate;
            audio.volume = volume;
          }}
          onDurationChange={(event) => {
            const nextDuration = event.currentTarget.duration;
            setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);
          }}
          onTimeUpdate={(event) => {
            const audio = event.currentTarget;
            const nextDuration = Number.isFinite(audio.duration)
              ? audio.duration
              : 0;
            setCurrentTime(audio.currentTime);
            setDuration(nextDuration);
            onTimeChange?.(audio.currentTime, nextDuration);
          }}
          onVolumeChange={(event) => {
            setVolume(event.currentTarget.volume);
            setIsMuted(event.currentTarget.muted);
          }}
          onError={(event) => {
            setFailedKey(sourceKey);
            setIsPlaying(false);
            onError?.(event);
          }}
          {...rest}
        />

        <div className="flex items-center gap-3.5">
          <div
            className={cn(
              'relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/60 bg-primary-soft text-primary-soft-foreground shadow-win-xs',
              compact ? 'h-12 w-12' : 'h-14 w-14'
            )}
          >
            {showArtwork ? (
              <img
                src={artwork}
                alt={title}
                onError={() => setArtworkFailedUrl(artwork ?? null)}
                className="h-full w-full object-cover"
              />
            ) : (
              <Music
                className={compact ? 'h-5 w-5' : 'h-6 w-6'}
                aria-hidden="true"
              />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold tracking-[-0.015em] text-foreground">
              {title}
            </p>
            {artist ? (
              <p className="truncate text-xs text-muted-foreground">{artist}</p>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => seekTo(currentTime - 10)}
              aria-label="Skip back 10 seconds"
              disabled={hasError}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              aria-pressed={isPlaying}
              disabled={hasError}
              className={cn(
                'flex cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground shadow-win-sm transition-transform duration-150 hover:scale-[1.04] hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45',
                compact ? 'h-9 w-9' : 'h-10 w-10'
              )}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Play
                  className="ml-0.5 h-4 w-4 fill-current"
                  aria-hidden="true"
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => seekTo(currentTime + 10)}
              aria-label="Skip forward 10 seconds"
              disabled={hasError}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {hasError ? (
          <div
            role="alert"
            className="mt-3 flex items-center gap-2 rounded-xl border border-danger-soft-border bg-danger-soft px-3 py-2 text-xs text-danger-soft-foreground"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Unable to load this audio track.</span>
          </div>
        ) : (
          <>
            <div className="mt-3.5 flex items-center gap-2.5">
              <span className="w-10 shrink-0 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
                {formatTime(currentTime)}
              </span>

              <div className="relative flex h-5 flex-1 items-center">
                <div className="pointer-events-none relative h-1.5 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-primary transition-all duration-75"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <input
                  type="range"
                  aria-label="Seek"
                  min={0}
                  max={duration > 0 ? duration : 0}
                  step={0.1}
                  value={duration > 0 ? Math.min(currentTime, duration) : 0}
                  onChange={(event) => seekTo(Number(event.target.value))}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                />
              </div>

              <span className="w-10 shrink-0 text-right font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
                {formatTime(duration)}
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                  aria-pressed={isMuted}
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <VolumeIcon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
                <input
                  type="range"
                  aria-label="Volume"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={(event) =>
                    handleVolumeChange(Number(event.target.value))
                  }
                  className="h-1 w-20 cursor-pointer accent-primary"
                />
              </div>

              <div className="flex items-center gap-1">
                {extraControls}

                <div ref={speedMenuRef} className="relative">
                  <button
                    type="button"
                    aria-label={`Playback speed ${playbackRate}x`}
                    aria-haspopup="menu"
                    aria-expanded={speedMenuOpen}
                    aria-controls={speedMenuId}
                    onClick={() => setSpeedMenuOpen((prev) => !prev)}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 font-mono text-[11px] font-medium text-muted-foreground tabular-nums transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                    {playbackRate}x
                  </button>

                  {speedMenuOpen ? (
                    <div
                      id={speedMenuId}
                      role="menu"
                      aria-label="Playback speed"
                      className="win-popover-enter absolute right-0 bottom-8 z-20 min-w-24 rounded-xl border border-border/80 bg-popover p-1 text-popover-foreground shadow-win-popover"
                    >
                      {playbackRates.map((rate) => {
                        const selected = rate === playbackRate;
                        return (
                          <button
                            key={rate}
                            type="button"
                            role="menuitemradio"
                            aria-checked={selected}
                            onClick={() => {
                              setPlaybackRate(rate);
                              if (audioRef.current) {
                                audioRef.current.playbackRate = rate;
                              }
                              setSpeedMenuOpen(false);
                            }}
                            className={cn(
                              'flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 font-mono text-xs tabular-nums transition-colors',
                              selected
                                ? 'bg-primary text-primary-foreground'
                                : 'text-foreground hover:bg-accent'
                            )}
                          >
                            <span>{rate}x</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>

                {downloadable && src ? (
                  <a
                    href={src}
                    download={downloadFileName ?? true}
                    aria-label="Download audio"
                    className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }
);

AudioPlayer.displayName = 'AudioPlayer';

export { AudioPlayer };
export type { AudioPlayerProps };
