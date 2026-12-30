import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from "@/internal/icons";
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';

/** Direction of continuous {@link Marquee} motion. */
export type MarqueeDirection = 'left' | 'right';

/** Axis along which the {@link Marquee} scrolls. */
export type MarqueeOrientation = 'horizontal' | 'vertical';

/**
 * Props for the {@link Marquee} continuous ticker component.
 */
export interface MarqueeProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Duration of a full marquee cycle in seconds.
   * @default 24
   */
  duration?: number;
  /**
   * Scroll direction along the marquee axis.
   * @default 'left'
   */
  direction?: MarqueeDirection;
  /**
   * Layout and scroll axis.
   * @default 'horizontal'
   */
  orientation?: MarqueeOrientation;
  /**
   * Pauses animation while the user hovers the marquee.
   * @default true
   */
  pauseOnHover?: boolean;
  /** Controlled paused state. */
  paused?: boolean;
  /**
   * Initial paused state for uncontrolled usage.
   * @default false
   */
  defaultPaused?: boolean;
  /** Callback fired whenever the user toggles playback. */
  onPausedChange?: (paused: boolean) => void;
  /**
   * Accessible label for the Pause button when the marquee is playing.
   * @default 'Pause marquee'
   */
  pauseLabel?: string;
  /**
   * Accessible label for the Play button when the marquee is paused.
   * @default 'Play marquee'
   */
  playLabel?: string;
  /**
   * Renders the WCAG 2.2.2 Pause/Play toggle control. Always visible by default.
   * @default true
   */
  showControls?: boolean;
  /**
   * Applies subtle edge fade masks at the ends of the marquee viewport.
   * @default true
   */
  fadeEdges?: boolean;
  /**
   * CSS gap between repeated items inside the track.
   * @default '1.5rem'
   */
  gap?: string;
  /** Items scrolled across the marquee track. */
  children?: React.ReactNode;
}

/**
 * Continuous Windows Fluent 2-style ticker using `.win-ui-marquee` and `.win-ui-marquee-track`.
 * Includes a mandatory visible Pause/Play toggle button (WCAG 2.2.2) with clear label
 * switching and no conflicting `aria-pressed` attribute, and honors `prefers-reduced-motion`.
 *
 * @example
 * ```tsx
 * import { Marquee } from 'win-ui/marquee';
 *
 * <Marquee duration={20} pauseOnHover aria-label="Partner logos">
 *   <span>Acme</span>
 *   <span>Globex</span>
 *   <span>Initech</span>
 * </Marquee>
 * ```
 */
export const Marquee = React.forwardRef<HTMLDivElement, MarqueeProps>(
  (
    {
      duration = 24,
      direction = 'left',
      orientation = 'horizontal',
      pauseOnHover = true,
      paused,
      defaultPaused = false,
      onPausedChange,
      pauseLabel = 'Pause marquee',
      playLabel = 'Play marquee',
      showControls = true,
      fadeEdges = true,
      gap = '1.5rem',
      className,
      style,
      children,
      ...rest
    },
    ref
  ) => {
    const [internalPaused, setInternalPaused] = useState(defaultPaused);
    const duplicateRef = useRef<HTMLDivElement>(null);
    const trackId = useStableId('win-marquee-track');
    const isControlled = paused !== undefined;
    const isPaused = isControlled ? paused : internalPaused;
    const isVertical = orientation === 'vertical';

    useEffect(() => {
      const clone = duplicateRef.current;
      if (!clone) return;
      clone.setAttribute('inert', '');
    }, []);

    const handleToggle = () => {
      const next = !isPaused;
      if (!isControlled) {
        setInternalPaused(next);
      }
      onPausedChange?.(next);
    };

    const fadeMask = fadeEdges
      ? isVertical
        ? {
            maskImage:
              'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent, black 10%, black 90%, transparent)',
          }
        : {
            maskImage:
              'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
          }
      : undefined;

    const trackStyle = {
      '--win-marquee-duration': `${duration}s`,
      gap,
    } as React.CSSProperties;

    return (
      <div
        ref={ref}
        data-paused={isPaused ? 'true' : 'false'}
        data-orientation={orientation}
        style={style}
        className={cn(
          'win-ui',
          'win-ui-marquee relative flex min-w-0 max-w-full items-center gap-2',
          isVertical && 'flex-col items-stretch',
          className
        )}
        {...rest}
      >
        <div
          id={trackId}
          style={fadeMask}
          className={cn(
            'min-w-0 flex-1 overflow-hidden',
            isVertical && 'min-h-0'
          )}
        >
          <div
            data-direction={direction}
            data-orientation={orientation}
            data-pause-on-hover={pauseOnHover ? 'true' : 'false'}
            data-paused={isPaused ? 'true' : 'false'}
            style={trackStyle}
            className="win-ui-marquee-track"
          >
            <div
              style={{ gap }}
              className={cn(
                'flex shrink-0 items-center',
                isVertical && 'w-full flex-col items-stretch'
              )}
            >
              {children}
            </div>
            <div
              ref={duplicateRef}
              aria-hidden="true"
              style={{ gap }}
              className={cn(
                'flex shrink-0 items-center',
                isVertical && 'w-full flex-col items-stretch'
              )}
            >
              {children}
            </div>
          </div>
        </div>

        {showControls ? (
          <button
            type="button"
            onClick={handleToggle}
            aria-label={isPaused ? playLabel : pauseLabel}
            aria-controls={trackId}
            className={cn(
              'inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border/80 bg-card/90 px-2.5 text-xs font-medium text-foreground shadow-win-xs backdrop-blur-md',
              'transition-colors duration-150 ease-out hover:bg-muted/80 motion-reduce:transition-none',
              'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35',
              isVertical && 'self-end'
            )}
          >
            {isPaused ? (
              <Play className="size-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Pause className="size-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>{isPaused ? 'Play' : 'Pause'}</span>
          </button>
        ) : null}
      </div>
    );
  }
);

Marquee.displayName = 'Marquee';
