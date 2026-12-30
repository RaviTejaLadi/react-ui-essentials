import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';

interface HoverCardContextValue {
  opened: boolean;
  open: () => void;
  close: () => void;
}

const HoverCardContext = createContext<HoverCardContextValue | null>(null);

interface HoverCardProps {
  children: ReactNode;
  openDelay?: number;
  closeDelay?: number;
  className?: string;
}

const HoverCard = ({
  children,
  openDelay = 120,
  closeDelay = 150,
  className,
}: HoverCardProps) => {
  const [opened, setOpened] = useState(false);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (openTimer.current !== null) window.clearTimeout(openTimer.current);
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    };
  }, []);

  const open = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    openTimer.current = window.setTimeout(() => setOpened(true), openDelay);
  };

  const close = () => {
    if (openTimer.current !== null) window.clearTimeout(openTimer.current);
    closeTimer.current = window.setTimeout(() => setOpened(false), closeDelay);
  };

  useEffect(() => {
    if (!opened) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpened(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [opened]);

  return (
    <HoverCardContext.Provider value={{ opened, open, close }}>
      <div
        onMouseEnter={open}
        onMouseLeave={close}
        onFocus={open}
        onBlur={close}
        className={cn('win-ui', 'relative inline-block', className)}
      >
        {children}
      </div>
    </HoverCardContext.Provider>
  );
};

HoverCard.displayName = 'HoverCard';

const HoverCardTarget = ({ children }: { children: ReactNode }) => (
  <>{children}</>
);
HoverCardTarget.displayName = 'HoverCardTarget';

const HoverCardDropdown = ({
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement>) => {
  const ctx = useContext(HoverCardContext);
  if (!ctx?.opened) return null;

  return (
    <div
      className={cn(
        'win-popover-enter border-border/80 bg-popover/95 text-popover-foreground shadow-win-popover absolute left-0 top-[calc(100%+8px)] z-50 w-72 max-w-[calc(100vw-2rem)] rounded-[12px] border p-4 backdrop-blur-xl',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
};

HoverCardDropdown.displayName = 'HoverCardDropdown';

const HoverCardComponent = Object.assign(HoverCard, {
  Target: HoverCardTarget,
  Dropdown: HoverCardDropdown,
});

export { HoverCardComponent as HoverCard, HoverCardTarget, HoverCardDropdown };
export type { HoverCardProps };
