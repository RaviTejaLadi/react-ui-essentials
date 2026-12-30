import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type VideoHTMLAttributes,
} from 'react';
import {
  Gauge,
  Maximize2,
  Minimize2,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  Subtitles,
  VideoOff,
  Volume1,
  Volume2,
  VolumeX,
} from "@/internal/icons";
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';
import { useStableId } from '@/hooks/useStableId';

type VideoPlayerAspectRatio = '16/9' | '4/3' | '21/9' | '1/1' | 'auto';

interface VideoPlayerTrack {
  /** URL of the WebVTT track file. */
  src: string;
  /** BCP 47 language code (e.g. `'en'`). */
  srcLang: string;
  /** Human-readable track title. */
  label: string;
  /** Track kind (`'subtitles' | 'captions' | ...`). @default 'captions' */
  kind?: 'subtitles' | 'captions' | 'descriptions' | 'chapters' | 'metadata';
  /** Enables this track by default. */
  default?: boolean;
}

/**
 * Props for the {@link VideoPlayer} component.
 */
interface VideoPlayerProps extends Omit<
  VideoHTMLAttributes<HTMLVideoElement>,
  'controls' | 'className'
> {
  /** Optional title displayed in the top glass header on hover/focus. */
  title?: string;
  /** Aspect ratio container preset. @default '16/9' */
  aspectRatio?: VideoPlayerAspectRatio;
  /** Caption/subtitle `<track>` definitions. */
  tracks?: VideoPlayerTrack[];
  /** Playback rate menu options. @default [0.5, 0.75, 1, 1.25, 1.5, 2] */
  playbackRates?: number[];
  /** Initial playback rate. @default 1 */
  defaultPlaybackRate?: number;
  /** Keep custom control bar permanently visible instead of dimming while playing. @default false */
  controlsAlwaysVisible?: boolean;
  /** Extra classes applied to the outer player frame. */
  wrapperClassName?: string;
  /** Extra classes applied to the native `<video>` element. */
  className?: string;
  /** Emits play state changes. */
  onPlayStateChange?: (playing: boolean) => void;
  /** Emits playback timestamp updates in seconds. */
  onTimeChange?: (currentTime: number, duration: number) => void;
}

const DEFAULT_RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

const ASPECT_CLASSES: Record<VideoPlayerAspectRatio, string> = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '21/9': 'aspect-[21/9]',
  '1/1': 'aspect-square',
  auto: '',
};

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

function getBufferedFraction(video: HTMLVideoElement | null): number {
  if (!video || !video.duration || !video.buffered.length) return 0;
  try {
    const end = video.buffered.end(video.buffered.length - 1);
    return Math.min(1, Math.max(0, end / video.duration));
  } catch {
    return 0;
  }
}

/**
 * Windows Fluent 2-styled HTML5 video player with custom glass controls, buffered seek bar,
 * `tabular-nums` timestamps, volume slider, playback speed menu, captions toggle,
 * Picture-in-Picture, fullscreen, and keyboard shortcuts (`Space`, `←`, `→`, `M`, `F`).
 */
const VideoPlayer = forwardRef<HTMLVideoElement, VideoPlayerProps>(
  (
    {
      id,
      src,
      poster,
      title,
      aspectRatio = '16/9',
      tracks,
      playbackRates = DEFAULT_RATES,
      defaultPlaybackRate = 1,
      controlsAlwaysVisible = false,
      wrapperClassName,
      className,
      autoPlay,
      loop,
      muted: mutedProp,
      playsInline = true,
      preload = 'metadata',
      onEnded,
      onError,
      onPlayStateChange,
      onTimeChange,
      ...rest
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const speedMenuRef = useRef<HTMLDivElement>(null);
    const mergedVideoRef = useMergedRef(videoRef, ref);
    const autoId = useStableId('win-video-player');
    const videoId = id ?? autoId;
    const speedMenuId = `${videoId}-speed-menu`;

    const hasTracks = Boolean(tracks && tracks.length > 0);
    const defaultCaptionsOn = Boolean(tracks?.some((t) => t.default));
    const sourceKey = src ?? '__inline__';

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [buffered, setBuffered] = useState(0);
    const [volume, setVolume] = useState(mutedProp ? 0 : 1);
    const [isMuted, setIsMuted] = useState(Boolean(mutedProp));
    const [playbackRate, setPlaybackRate] = useState(defaultPlaybackRate);
    const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
    const [captionsEnabled, setCaptionsEnabled] = useState(defaultCaptionsOn);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isPiP, setIsPiP] = useState(false);
    const [failedKey, setFailedKey] = useState<string | null>(null);

    const hasError = failedKey === sourceKey;
    const progressPct =
      duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
    const bufferedPct = buffered * 100;

    const pipSupported =
      typeof document !== 'undefined' &&
      Boolean(
        (document as Document & { pictureInPictureEnabled?: boolean })
          .pictureInPictureEnabled
      );

    useEffect(() => {
      if (videoRef.current) {
        videoRef.current.playbackRate = playbackRate;
      }
    }, [playbackRate]);

    useEffect(() => {
      if (typeof document === 'undefined') return;
      const handleFullscreenChange = () => {
        setIsFullscreen(document.fullscreenElement === containerRef.current);
      };
      document.addEventListener('fullscreenchange', handleFullscreenChange);
      return () =>
        document.removeEventListener(
          'fullscreenchange',
          handleFullscreenChange
        );
    }, []);

    useEffect(() => {
      const video = videoRef.current;
      if (!video) return;
      const handleEnterPiP = () => setIsPiP(true);
      const handleLeavePiP = () => setIsPiP(false);
      video.addEventListener('enterpictureinpicture', handleEnterPiP);
      video.addEventListener('leavepictureinpicture', handleLeavePiP);
      return () => {
        video.removeEventListener('enterpictureinpicture', handleEnterPiP);
        video.removeEventListener('leavepictureinpicture', handleLeavePiP);
      };
    }, []);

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

    const applyCaptionsMode = useCallback((enabled: boolean) => {
      const video = videoRef.current;
      if (!video?.textTracks) return;
      for (let i = 0; i < video.textTracks.length; i += 1) {
        const track = video.textTracks[i];
        if (track.kind === 'captions' || track.kind === 'subtitles') {
          track.mode = enabled && i === 0 ? 'showing' : 'hidden';
        }
      }
    }, []);

    const togglePlay = useCallback(() => {
      const video = videoRef.current;
      if (!video || hasError) return;
      if (video.paused || video.ended) {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            setIsPlaying(false);
          });
        }
      } else {
        video.pause();
      }
    }, [hasError]);

    const seekTo = useCallback(
      (seconds: number) => {
        const video = videoRef.current;
        if (!video) return;
        const max =
          Number.isFinite(video.duration) && video.duration > 0
            ? video.duration
            : duration;
        const clamped = Math.max(0, max > 0 ? Math.min(seconds, max) : seconds);
        video.currentTime = clamped;
        setCurrentTime(clamped);
        onTimeChange?.(clamped, max);
      },
      [duration, onTimeChange]
    );

    const handleVolumeChange = useCallback((nextVolume: number) => {
      const video = videoRef.current;
      const clamped = Math.max(0, Math.min(1, nextVolume));
      setVolume(clamped);
      setIsMuted(clamped === 0);
      if (video) {
        video.volume = clamped;
        video.muted = clamped === 0;
      }
    }, []);

    const toggleMute = useCallback(() => {
      const video = videoRef.current;
      if (!video) return;
      const nextMuted = !isMuted;
      setIsMuted(nextMuted);
      video.muted = nextMuted;
      if (!nextMuted && volume === 0) {
        setVolume(0.5);
        video.volume = 0.5;
      }
    }, [isMuted, volume]);

    const toggleCaptions = useCallback(() => {
      if (!hasTracks) return;
      const next = !captionsEnabled;
      setCaptionsEnabled(next);
      applyCaptionsMode(next);
    }, [applyCaptionsMode, captionsEnabled, hasTracks]);

    const toggleFullscreen = useCallback(() => {
      if (typeof document === 'undefined') return;
      const container = containerRef.current;
      if (!container) return;
      if (document.fullscreenElement === container) {
        document.exitFullscreen?.().catch(() => {});
      } else {
        container.requestFullscreen?.().catch(() => {});
      }
    }, []);

    const togglePiP = useCallback(() => {
      if (typeof document === 'undefined') return;
      const video = videoRef.current;
      if (!video || !pipSupported) return;
      const doc = document as Document & {
        pictureInPictureElement?: Element | null;
        exitPictureInPicture?: () => Promise<void>;
      };
      if (doc.pictureInPictureElement === video) {
        doc.exitPictureInPicture?.().catch(() => {});
      } else if (typeof video.requestPictureInPicture === 'function') {
        video.requestPictureInPicture().catch(() => {});
      }
    }, [pipSupported]);

    const handleRetry = useCallback(() => {
      setFailedKey(null);
      videoRef.current?.load();
    }, []);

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
        case 'k':
        case 'K':
          event.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          seekTo(currentTime - 5);
          break;
        case 'ArrowRight':
          event.preventDefault();
          seekTo(currentTime + 5);
          break;
        case 'm':
        case 'M':
          event.preventDefault();
          toggleMute();
          break;
        case 'f':
        case 'F':
          event.preventDefault();
          toggleFullscreen();
          break;
        case 'c':
        case 'C':
          if (hasTracks) {
            event.preventDefault();
            toggleCaptions();
          }
          break;
        default:
          break;
      }
    };

    const VolumeIcon =
      isMuted || volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;

    const showBar =
      controlsAlwaysVisible || !isPlaying || speedMenuOpen || isFullscreen;

    return (
      <div
        ref={containerRef}
        tabIndex={0}
        role="region"
        aria-label={title ? `Video player: ${title}` : 'Video player'}
        onKeyDown={handleKeyDown}
        className={cn(
          'win-ui group relative w-full min-w-0 overflow-hidden rounded-2xl border border-border/75 bg-dark text-white shadow-win-md outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          ASPECT_CLASSES[aspectRatio],
          wrapperClassName
        )}
      >
        <video
          ref={mergedVideoRef}
          id={videoId}
          src={src}
          poster={poster}
          autoPlay={autoPlay}
          loop={loop}
          muted={isMuted}
          playsInline={playsInline}
          preload={preload}
          onClick={togglePlay}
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
            const video = event.currentTarget;
            setDuration(Number.isFinite(video.duration) ? video.duration : 0);
            video.playbackRate = playbackRate;
            video.volume = volume;
            setBuffered(getBufferedFraction(video));
            if (hasTracks) {
              applyCaptionsMode(captionsEnabled);
            }
          }}
          onTimeUpdate={(event) => {
            const video = event.currentTarget;
            const nextDuration = Number.isFinite(video.duration)
              ? video.duration
              : 0;
            setCurrentTime(video.currentTime);
            setDuration(nextDuration);
            setBuffered(getBufferedFraction(video));
            onTimeChange?.(video.currentTime, nextDuration);
          }}
          onProgress={(event) => {
            setBuffered(getBufferedFraction(event.currentTarget));
          }}
          onDurationChange={(event) => {
            const nextDuration = event.currentTarget.duration;
            setDuration(Number.isFinite(nextDuration) ? nextDuration : 0);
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
          className={cn(
            'block w-full cursor-pointer bg-dark object-contain',
            aspectRatio !== 'auto' && 'h-full',
            hasError && 'invisible',
            className
          )}
          {...rest}
        >
          {tracks?.map((track) => (
            <track
              key={`${track.kind ?? 'captions'}-${track.srcLang}-${track.src}`}
              src={track.src}
              srcLang={track.srcLang}
              label={track.label}
              kind={track.kind ?? 'captions'}
              default={track.default}
            />
          ))}
        </video>

        {title && !hasError ? (
          <div
            className={cn(
              'pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/70 via-black/30 to-transparent px-4 pt-3 pb-8 transition-opacity duration-200',
              showBar ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            )}
          >
            <p className="truncate text-sm font-medium tracking-[-0.01em] text-white/95">
              {title}
            </p>
          </div>
        ) : null}

        {!isPlaying && !hasError ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <button
              type="button"
              onClick={togglePlay}
              aria-label="Play video"
              className="pointer-events-auto flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-black/50 text-white shadow-win-lg backdrop-blur-md transition-transform duration-150 hover:scale-105 hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-14 sm:w-14"
            >
              <Play
                className="ml-0.5 h-5 w-5 fill-current sm:h-6 sm:w-6"
                aria-hidden="true"
              />
            </button>
          </div>
        ) : null}

        {hasError ? (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-dark p-6 text-center text-white"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-white/10">
              <VideoOff className="h-5 w-5 text-white/80" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">Unable to play video</p>
              <p className="text-xs text-white/65">
                Check the media source URL or supported codec format.
              </p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-white/12 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : null}

        {!hasError ? (
          <div
            className={cn(
              'absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/55 to-transparent px-3 pt-8 pb-3 transition-opacity duration-200',
              showBar
                ? 'opacity-100'
                : 'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100'
            )}
          >
            <div className="relative mb-2 flex h-4 items-center">
              <div className="pointer-events-none relative h-1 w-full overflow-hidden rounded-full bg-white/25">
                <div
                  data-testid="video-buffered-bar"
                  className="absolute inset-y-0 left-0 rounded-full bg-white/40 transition-all duration-150"
                  style={{ width: `${bufferedPct}%` }}
                />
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
                className="absolute inset-0 h-full w-full cursor-pointer opacity-0 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1">
              <div className="flex min-w-0 flex-wrap items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                  aria-pressed={isPlaying}
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white sm:h-8 sm:w-8"
                >
                  {isPlaying ? (
                    <Pause
                      className="h-3.5 w-3.5 fill-current sm:h-4 sm:w-4"
                      aria-hidden="true"
                    />
                  ) : (
                    <Play
                      className="ml-0.5 h-3.5 w-3.5 fill-current sm:h-4 sm:w-4"
                      aria-hidden="true"
                    />
                  )}
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Unmute' : 'Mute'}
                    aria-pressed={isMuted}
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white sm:h-8 sm:w-8"
                  >
                    <VolumeIcon
                      className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                      aria-hidden="true"
                    />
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
                    className="h-1 w-10 cursor-pointer accent-white sm:w-16"
                  />
                </div>

                <span className="shrink-0 whitespace-nowrap font-mono text-[10px] font-medium tracking-tight text-white/90 tabular-nums sm:text-[11px]">
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <div ref={speedMenuRef} className="relative">
                  <button
                    type="button"
                    aria-label={`Playback speed ${playbackRate}x`}
                    aria-haspopup="menu"
                    aria-expanded={speedMenuOpen}
                    aria-controls={speedMenuId}
                    onClick={() => setSpeedMenuOpen((prev) => !prev)}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 font-mono text-[11px] font-medium text-white tabular-nums transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                    {playbackRate}x
                  </button>

                  {speedMenuOpen ? (
                    <div
                      id={speedMenuId}
                      role="menu"
                      aria-label="Playback speed"
                      className="win-popover-enter absolute right-0 bottom-10 z-20 min-w-24 rounded-xl border border-white/15 bg-dark/95 p-1 shadow-win-popover backdrop-blur-xl"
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
                              if (videoRef.current) {
                                videoRef.current.playbackRate = rate;
                              }
                              setSpeedMenuOpen(false);
                            }}
                            className={cn(
                              'flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-1.5 font-mono text-xs tabular-nums transition-colors',
                              selected
                                ? 'bg-primary text-primary-foreground'
                                : 'text-white/85 hover:bg-white/12'
                            )}
                          >
                            <span>{rate}x</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>

                {hasTracks ? (
                  <button
                    type="button"
                    onClick={toggleCaptions}
                    aria-label={
                      captionsEnabled ? 'Disable captions' : 'Enable captions'
                    }
                    aria-pressed={captionsEnabled}
                    className={cn(
                      'flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-white',
                      captionsEnabled
                        ? 'bg-white/20 text-white'
                        : 'text-white/80 hover:bg-white/15 hover:text-white'
                    )}
                  >
                    <Subtitles className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}

                {pipSupported ? (
                  <button
                    type="button"
                    onClick={togglePiP}
                    aria-label={
                      isPiP
                        ? 'Exit Picture-in-Picture'
                        : 'Enter Picture-in-Picture'
                    }
                    aria-pressed={isPiP}
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <PictureInPicture2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={
                    isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'
                  }
                  aria-pressed={isFullscreen}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }
);

VideoPlayer.displayName = 'VideoPlayer';

export { VideoPlayer };
export type { VideoPlayerProps, VideoPlayerTrack, VideoPlayerAspectRatio };
