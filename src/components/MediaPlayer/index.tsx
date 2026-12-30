import { forwardRef, useCallback, useMemo, useState } from 'react';
import {
  Film,
  ListMusic,
  Music,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from "@/internal/icons";
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';
import { useStableId } from '@/hooks/useStableId';
import { AudioPlayer } from '../AudioPlayer';
import { VideoPlayer, type VideoPlayerTrack } from '../VideoPlayer';

type MediaType = 'audio' | 'video';
type MediaRepeatMode = 'off' | 'all' | 'one';

interface MediaItem {
  /** Unique identifier for queue tracking. */
  id: string;
  /** Audio or video source URL. */
  src: string;
  /** Explicit media type; inferred from extension when omitted. */
  type?: MediaType;
  /** Track or clip title. */
  title: string;
  /** Secondary artist / author / subtitle line. */
  artist?: string;
  /** Optional subtitle alias for video items. */
  subtitle?: string;
  /** Poster image for video items. */
  poster?: string;
  /** Album art URL for audio items. */
  artwork?: string;
  /** Preformatted or numeric duration shown in the queue. */
  duration?: string | number;
  /** Caption/subtitle tracks for video items. */
  tracks?: VideoPlayerTrack[];
}

/**
 * Props for the {@link MediaPlayer} component.
 */
interface MediaPlayerProps {
  /** Playlist queue of audio and/or video items. */
  items?: MediaItem[];
  /** Controlled active queue index. */
  activeIndex?: number;
  /** Uncontrolled initial queue index. @default 0 */
  defaultActiveIndex?: number;
  /** Fires whenever the active queue item changes. */
  onActiveIndexChange?: (index: number, item: MediaItem) => void;
  /** Convenience single-source URL when `items` is not supplied. */
  src?: string;
  /** Explicit type for single-source playback. */
  type?: MediaType;
  /** Title for single-source playback. */
  title?: string;
  /** Artist/subtitle for single-source playback. */
  artist?: string;
  /** Poster/artwork for single-source playback. */
  poster?: string;
  /** Album art for single-source playback. */
  artwork?: string;
  /** Tracks for single-source video playback. */
  tracks?: VideoPlayerTrack[];
  /** Displays the queue list panel by default when multiple items exist. @default true */
  showQueue?: boolean;
  /** Initial shuffle state. @default false */
  defaultShuffle?: boolean;
  /** Initial repeat mode. @default 'off' */
  defaultRepeat?: MediaRepeatMode;
  /** Automatically play next item when advancing. @default false */
  autoAdvance?: boolean;
  /** Extra classes applied to the outer container. */
  className?: string;
}

const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogv|mkv)(\?|#|$)/i;
const AUDIO_EXT_RE = /\.(mp3|wav|ogg|m4a|flac|aac|opus)(\?|#|$)/i;

function resolveMediaType(item: MediaItem): MediaType {
  if (item.type) return item.type;
  if (VIDEO_EXT_RE.test(item.src)) return 'video';
  if (AUDIO_EXT_RE.test(item.src)) return 'audio';
  return item.poster ? 'video' : 'audio';
}

function formatDuration(duration: string | number | undefined): string | null {
  if (duration === undefined || duration === null) return null;
  if (typeof duration === 'string') return duration;
  if (!Number.isFinite(duration) || duration < 0) return null;
  const total = Math.floor(duration);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Universal Windows Fluent 2 media player that routes audio, video, and mixed playlists
 * through unified `AudioPlayer` and `VideoPlayer` controls with queue management,
 * previous/next navigation, shuffle, and repeat modes.
 */
const MediaPlayer = forwardRef<HTMLDivElement, MediaPlayerProps>(
  (
    {
      items: itemsProp,
      activeIndex: controlledIndex,
      defaultActiveIndex = 0,
      onActiveIndexChange,
      src,
      type,
      title = 'Untitled media',
      artist,
      poster,
      artwork,
      tracks,
      showQueue = true,
      defaultShuffle = false,
      defaultRepeat = 'off',
      autoAdvance = false,
      className,
    },
    ref
  ) => {
    const mergedRef = useMergedRef(ref);
    const queueId = useStableId('win-media-queue');

    const playlist = useMemo<MediaItem[]>(() => {
      if (itemsProp && itemsProp.length > 0) return itemsProp;
      if (src) {
        return [
          {
            id: 'single-media-item',
            src,
            type,
            title,
            artist,
            poster,
            artwork,
            tracks,
          },
        ];
      }
      return [];
    }, [itemsProp, src, type, title, artist, poster, artwork, tracks]);

    const isControlled = controlledIndex !== undefined;
    const [internalIndex, setInternalIndex] = useState(defaultActiveIndex);
    const [shuffle, setShuffle] = useState(defaultShuffle);
    const [repeat, setRepeat] = useState<MediaRepeatMode>(defaultRepeat);
    const [queueVisible, setQueueVisible] = useState(showQueue);
    const [playNonce, setPlayNonce] = useState(0);

    const rawIndex = isControlled ? controlledIndex : internalIndex;
    const currentIndex =
      playlist.length > 0
        ? Math.max(0, Math.min(rawIndex, playlist.length - 1))
        : 0;
    const activeItem = playlist[currentIndex];
    const hasPlaylist = playlist.length > 1;

    const selectIndex = useCallback(
      (nextIndex: number) => {
        if (playlist.length === 0) return;
        const bounded =
          ((nextIndex % playlist.length) + playlist.length) % playlist.length;
        if (!isControlled) setInternalIndex(bounded);
        onActiveIndexChange?.(bounded, playlist[bounded]);
      },
      [isControlled, onActiveIndexChange, playlist]
    );

    const handleNext = useCallback(() => {
      if (playlist.length <= 1) return;
      if (shuffle) {
        let next = currentIndex;
        if (playlist.length === 2) {
          next = currentIndex === 0 ? 1 : 0;
        } else {
          next =
            (currentIndex +
              1 +
              Math.floor(Math.random() * (playlist.length - 1))) %
            playlist.length;
        }
        selectIndex(next);
        return;
      }
      selectIndex(currentIndex + 1);
    }, [currentIndex, playlist.length, selectIndex, shuffle]);

    const handlePrevious = useCallback(() => {
      if (playlist.length <= 1) return;
      selectIndex(currentIndex - 1);
    }, [currentIndex, playlist.length, selectIndex]);

    const cycleRepeat = useCallback(() => {
      setRepeat((prev) =>
        prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off'
      );
    }, []);

    const handleEnded = useCallback(() => {
      if (repeat === 'one') {
        setPlayNonce((n) => n + 1);
        return;
      }
      if (!hasPlaylist) return;
      if (shuffle || repeat === 'all' || currentIndex < playlist.length - 1) {
        handleNext();
      }
    }, [
      currentIndex,
      handleNext,
      hasPlaylist,
      playlist.length,
      repeat,
      shuffle,
    ]);

    if (!activeItem) {
      return (
        <div
          ref={mergedRef}
          className={cn(
            'win-ui',
            'flex min-h-36 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card/70 p-6 text-center text-muted-foreground',
            className
          )}
        >
          <ListMusic className="h-6 w-6 opacity-70" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">No media queued</p>
          <p className="text-xs">
            Provide a media source URL or playlist items to begin playback.
          </p>
        </div>
      );
    }

    const activeType = resolveMediaType(activeItem);
    const repeatLabel =
      repeat === 'one'
        ? 'Repeat one'
        : repeat === 'all'
          ? 'Repeat all'
          : 'Repeat off';
    const RepeatIcon = repeat === 'one' ? Repeat1 : Repeat;

    return (
      <div
        ref={mergedRef}
        className={cn(
          'w-full space-y-3 rounded-2xl border border-border/75 bg-card/85 p-3 shadow-win-sm backdrop-blur-xl',
          className
        )}
      >
        {activeType === 'video' ? (
          <VideoPlayer
            key={`${activeItem.id}-${playNonce}`}
            src={activeItem.src}
            poster={activeItem.poster ?? activeItem.artwork}
            title={activeItem.title}
            tracks={activeItem.tracks}
            autoPlay={autoAdvance || playNonce > 0}
            loop={repeat === 'one'}
            onEnded={handleEnded}
            wrapperClassName="border-border/50"
          />
        ) : (
          <AudioPlayer
            key={`${activeItem.id}-${playNonce}`}
            src={activeItem.src}
            title={activeItem.title}
            artist={activeItem.artist ?? activeItem.subtitle}
            artwork={activeItem.artwork ?? activeItem.poster}
            autoPlay={autoAdvance || playNonce > 0}
            loop={repeat === 'one'}
            onEnded={handleEnded}
            wrapperClassName="border-border/60 shadow-none"
          />
        )}

        {hasPlaylist ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/65 bg-muted/45 px-2.5 py-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShuffle((prev) => !prev)}
                aria-label="Toggle shuffle"
                aria-pressed={shuffle}
                className={cn(
                  'flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                  shuffle
                    ? 'bg-primary-soft text-primary-soft-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handlePrevious}
                aria-label="Previous track"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                <SkipBack className="h-4 w-4 fill-current" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                aria-label="Next track"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                <SkipForward
                  className="h-4 w-4 fill-current"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={cycleRepeat}
                aria-label={repeatLabel}
                aria-pressed={repeat !== 'off'}
                className={cn(
                  'flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                  repeat !== 'off'
                    ? 'bg-primary-soft text-primary-soft-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                <RepeatIcon className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
                {currentIndex + 1} / {playlist.length}
              </span>

              <button
                type="button"
                onClick={() => setQueueVisible((prev) => !prev)}
                aria-expanded={queueVisible}
                aria-controls={queueId}
                aria-label={queueVisible ? 'Hide queue' : 'Show queue'}
                className={cn(
                  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                  queueVisible
                    ? 'bg-accent text-foreground'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                <ListMusic className="h-3.5 w-3.5" aria-hidden="true" />
                Queue
              </button>
            </div>
          </div>
        ) : null}

        {hasPlaylist && queueVisible ? (
          <ul
            id={queueId}
            aria-label="Playback queue"
            className="max-h-60 divide-y divide-border/50 overflow-y-auto rounded-xl border border-border/65 bg-card/80"
          >
            {playlist.map((item, idx) => {
              const isActive = idx === currentIndex;
              const itemType = resolveMediaType(item);
              const thumb = item.artwork ?? item.poster;
              const formattedDur = formatDuration(item.duration);

              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => selectIndex(idx)}
                    className={cn(
                      'flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                      isActive
                        ? 'bg-primary-soft text-primary-soft-foreground'
                        : 'text-foreground hover:bg-muted/60'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/60',
                        isActive
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {thumb ? (
                        <img
                          src={thumb}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : itemType === 'video' ? (
                        <Film className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Music className="h-4 w-4" aria-hidden="true" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium tracking-[-0.01em]">
                        {item.title}
                      </p>
                      <p
                        className={cn(
                          'truncate text-[11px]',
                          isActive
                            ? 'text-primary-soft-foreground/80'
                            : 'text-muted-foreground'
                        )}
                      >
                        {item.artist ??
                          item.subtitle ??
                          (itemType === 'video' ? 'Video' : 'Audio')}
                      </p>
                    </div>

                    {formattedDur ? (
                      <span
                        className={cn(
                          'shrink-0 font-mono text-[11px] tabular-nums',
                          isActive
                            ? 'text-primary-soft-foreground'
                            : 'text-muted-foreground'
                        )}
                      >
                        {formattedDur}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    );
  }
);

MediaPlayer.displayName = 'MediaPlayer';

export { MediaPlayer };
export type { MediaPlayerProps, MediaItem, MediaRepeatMode, MediaType };
