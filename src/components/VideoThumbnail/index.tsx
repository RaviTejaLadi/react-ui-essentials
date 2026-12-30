import {
  forwardRef,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { Film, Play } from "@/internal/icons";
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';

type VideoThumbnailAspectRatio = '16/9' | '4/3' | '1/1' | '21/9' | '9/16';

/**
 * Props for the {@link VideoThumbnail} preview card.
 */
interface VideoThumbnailProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'title'
> {
  /** Video URL used for lazy metadata frame preview when `poster` is omitted. */
  src?: string;
  /** Poster image URL displayed inside the frame. */
  poster?: string;
  /** Primary title displayed beneath the preview frame. */
  title?: ReactNode;
  /** Optional subtitle / channel / date displayed beneath the title. */
  subtitle?: ReactNode;
  /** Duration string (e.g. `'4:12'`) or numeric seconds formatted automatically. */
  duration?: string | number;
  /** Aspect ratio preset for the preview frame. @default '16/9' */
  aspectRatio?: VideoThumbnailAspectRatio;
  /** Timestamp (seconds) sought when grabbing a lazy frame from `src`. @default 0.5 */
  frameTime?: number;
  /** Optional top-left status badge (e.g. `HD`, `LIVE`). */
  badge?: ReactNode;
  /** Displays the centered Windows Fluent 2 glass play button overlay. @default true */
  showPlayButton?: boolean;
  /** Convenience callback triggered on click alongside `onClick`. */
  onPlay?: () => void;
  /** Extra classes applied to the inner media frame box. */
  mediaClassName?: string;
}

const ASPECT_CLASSES: Record<VideoThumbnailAspectRatio, string> = {
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  '21/9': 'aspect-[21/9]',
  '9/16': 'aspect-[9/16]',
};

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

interface VideoThumbnailMediaProps extends HTMLAttributes<HTMLDivElement> {
  aspectRatio?: VideoThumbnailAspectRatio;
}

const VideoThumbnailMedia = forwardRef<
  HTMLDivElement,
  VideoThumbnailMediaProps
>(({ aspectRatio = '16/9', className, children, ...rest }, ref) => (
  <div
    ref={ref}
    className={cn(
      'relative w-full overflow-hidden bg-muted',
      ASPECT_CLASSES[aspectRatio],
      className
    )}
    {...rest}
  >
    {children}
  </div>
));
VideoThumbnailMedia.displayName = 'VideoThumbnailMedia';

const VideoThumbnailPlayButton = ({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 flex items-center justify-center"
  >
    <span
      className={cn(
        'flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-black/50 text-white shadow-win-md backdrop-blur-md transition-all duration-200 group-hover:scale-105 group-hover:bg-primary',
        className
      )}
    >
      {children ?? <Play className="ml-0.5 h-5 w-5 fill-current" />}
    </span>
  </span>
);
VideoThumbnailPlayButton.displayName = 'VideoThumbnailPlayButton';

const VideoThumbnailBadge = ({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn(
      'absolute left-2.5 top-2.5 inline-flex items-center rounded-md border border-white/20 bg-black/55 px-2 py-0.5 text-[11px] font-medium tracking-wide text-white backdrop-blur-md',
      className
    )}
    {...rest}
  >
    {children}
  </span>
);
VideoThumbnailBadge.displayName = 'VideoThumbnailBadge';

const VideoThumbnailDuration = ({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLSpanElement>) => (
  <span
    className={cn(
      'absolute right-2.5 bottom-2.5 rounded-md bg-black/70 px-1.5 py-0.5 font-mono text-[11px] font-medium text-white tabular-nums backdrop-blur-sm',
      className
    )}
    {...rest}
  >
    {children}
  </span>
);
VideoThumbnailDuration.displayName = 'VideoThumbnailDuration';

const VideoThumbnailContent = forwardRef<
  HTMLDivElement,
  HTMLAttributes<HTMLDivElement>
>(({ className, ...rest }, ref) => (
  <div
    ref={ref}
    className={cn('w-full min-w-0 space-y-0.5 px-3.5 py-3', className)}
    {...rest}
  />
));
VideoThumbnailContent.displayName = 'VideoThumbnailContent';

const VideoThumbnailTitle = ({
  className,
  ...rest
}: HTMLAttributes<HTMLParagraphElement>) => (
  <p
    className={cn(
      'line-clamp-2 text-sm font-semibold leading-snug tracking-[-0.015em] text-foreground',
      className
    )}
    {...rest}
  />
);
VideoThumbnailTitle.displayName = 'VideoThumbnailTitle';

const VideoThumbnailSubtitle = ({
  className,
  ...rest
}: HTMLAttributes<HTMLParagraphElement>) => (
  <p
    className={cn('truncate text-xs text-muted-foreground', className)}
    {...rest}
  />
);
VideoThumbnailSubtitle.displayName = 'VideoThumbnailSubtitle';

/**
 * Aspect-ratio Windows Fluent 2 video preview card supporting both shorthand props and
 * shadcn-style compound composition (`VideoThumbnail.Media`, `.PlayButton`,
 * `.Badge`, `.Duration`, `.Content`, `.Title`, `.Subtitle`).
 */
const VideoThumbnailBase = forwardRef<HTMLButtonElement, VideoThumbnailProps>(
  (
    {
      src,
      poster,
      title,
      subtitle,
      duration,
      aspectRatio = '16/9',
      frameTime = 0.5,
      badge,
      showPlayButton = true,
      onPlay,
      onClick,
      className,
      mediaClassName,
      children,
      disabled,
      type = 'button',
      'aria-label': ariaLabelProp,
      ...rest
    },
    ref
  ) => {
    const mergedRef = useMergedRef(ref);
    const frameVideoRef = useRef<HTMLVideoElement>(null);
    const [posterFailedUrl, setPosterFailedUrl] = useState<string | null>(null);
    const [videoFrameFailedUrl, setVideoFrameFailedUrl] = useState<
      string | null
    >(null);

    const formattedDuration = formatDuration(duration);
    const hasPoster = Boolean(poster) && posterFailedUrl !== poster;
    const useVideoFrame =
      !hasPoster && Boolean(src) && videoFrameFailedUrl !== src;

    const computedAriaLabel =
      ariaLabelProp ??
      (typeof title === 'string'
        ? formattedDuration
          ? `Play ${title} (${formattedDuration})`
          : `Play ${title}`
        : 'Play video');

    return (
      <button
        ref={mergedRef}
        type={type}
        disabled={disabled}
        aria-label={computedAriaLabel}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) {
            onPlay?.();
          }
        }}
        className={cn(
          'win-ui group flex w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-2xl border border-border/75 bg-card text-left shadow-win-xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-win-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-win-xs',
          className
        )}
        {...rest}
      >
        {children ?? (
          <>
            <VideoThumbnailMedia
              aspectRatio={aspectRatio}
              className={mediaClassName}
            >
              {hasPoster ? (
                <img
                  src={poster}
                  alt={typeof title === 'string' ? title : ''}
                  loading="lazy"
                  onError={() => setPosterFailedUrl(poster ?? null)}
                  className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              ) : useVideoFrame ? (
                <video
                  ref={frameVideoRef}
                  src={src}
                  muted
                  playsInline
                  preload="metadata"
                  aria-hidden="true"
                  tabIndex={-1}
                  onLoadedMetadata={(event) => {
                    const video = event.currentTarget;
                    if (
                      Number.isFinite(video.duration) &&
                      video.duration > frameTime
                    ) {
                      try {
                        video.currentTime = frameTime;
                      } catch {
                        // Ignore seeking errors on restricted streams
                      }
                    }
                  }}
                  onError={() => setVideoFrameFailedUrl(src ?? null)}
                  className="pointer-events-none h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted via-muted/80 to-accent text-muted-foreground">
                  <Film className="h-8 w-8 opacity-65" aria-hidden="true" />
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/10 opacity-70 transition-opacity duration-200 group-hover:opacity-90"
              />

              {badge ? (
                <VideoThumbnailBadge>{badge}</VideoThumbnailBadge>
              ) : null}

              {showPlayButton ? <VideoThumbnailPlayButton /> : null}

              {formattedDuration ? (
                <VideoThumbnailDuration>
                  {formattedDuration}
                </VideoThumbnailDuration>
              ) : null}
            </VideoThumbnailMedia>

            {title || subtitle ? (
              <VideoThumbnailContent>
                {title ? (
                  <VideoThumbnailTitle>{title}</VideoThumbnailTitle>
                ) : null}
                {subtitle ? (
                  <VideoThumbnailSubtitle>{subtitle}</VideoThumbnailSubtitle>
                ) : null}
              </VideoThumbnailContent>
            ) : null}
          </>
        )}
      </button>
    );
  }
);

VideoThumbnailBase.displayName = 'VideoThumbnail';

const VideoThumbnail = Object.assign(VideoThumbnailBase, {
  Media: VideoThumbnailMedia,
  PlayButton: VideoThumbnailPlayButton,
  Badge: VideoThumbnailBadge,
  Duration: VideoThumbnailDuration,
  Content: VideoThumbnailContent,
  Title: VideoThumbnailTitle,
  Subtitle: VideoThumbnailSubtitle,
});

export {
  VideoThumbnail,
  VideoThumbnailMedia,
  VideoThumbnailPlayButton,
  VideoThumbnailBadge,
  VideoThumbnailDuration,
  VideoThumbnailContent,
  VideoThumbnailTitle,
  VideoThumbnailSubtitle,
};
export type {
  VideoThumbnailProps,
  VideoThumbnailAspectRatio,
  VideoThumbnailMediaProps,
};
