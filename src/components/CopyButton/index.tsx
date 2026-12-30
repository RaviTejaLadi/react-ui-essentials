import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Check, Copy } from "@/internal/icons";
import { cn } from '@/utils';

interface CopyButtonRenderProps {
  copied: boolean;
  copy: () => void;
}

interface CopyButtonProps {
  /** Text written to the clipboard when `copy()` is triggered. */
  value: string;
  /** Duration in milliseconds before `copied` resets. @default 1800 */
  timeout?: number;
  /** Optional render-prop receiving `{ copied, copy }`. */
  children?: (payload: CopyButtonRenderProps) => ReactNode;
  /** Optional callback fired after a copy succeeds or fails. */
  onCopy?: (copied: boolean) => void;
  /** Button label when rendering the default button UI. */
  label?: string;
  copiedLabel?: string;
  className?: string;
  disabled?: boolean;
}

const CopyButton = ({
  value,
  timeout = 1800,
  children,
  onCopy,
  label = 'Copy',
  copiedLabel = 'Copied',
  className,
  disabled = false,
}: CopyButtonProps) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copy = useCallback(() => {
    if (disabled) return;
    const finish = (ok: boolean) => {
      setCopied(ok);
      onCopy?.(ok);
      if (ok && typeof window !== 'undefined') {
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => setCopied(false), timeout);
      }
    };

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(value)
        .then(() => finish(true))
        .catch(() => finish(false));
      return;
    }

    try {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      finish(ok);
    } catch {
      finish(false);
    }
  }, [disabled, onCopy, timeout, value]);

  if (typeof children === 'function') {
    return (
      <>
        {/* eslint-disable-next-line react-hooks/refs */}
        {children({ copied, copy })}
        <span role="status" className="win-ui-sr-only">
          {copied ? copiedLabel : ''}
        </span>
      </>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={copy}
      aria-label={copied ? copiedLabel : label}
      className={cn(
        'border-input bg-card text-foreground shadow-win-xs inline-flex h-8 items-center gap-1.5 rounded-win-sm border px-3 text-[13px] font-medium transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35 disabled:pointer-events-none disabled:opacity-45',
        copied &&
          'border-success/40 bg-success-soft text-success-soft-foreground',
        className
      )}
    >
      {copied ? (
        <Check className="size-3.5" aria-hidden="true" />
      ) : (
        <Copy className="size-3.5" aria-hidden="true" />
      )}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
};

CopyButton.displayName = 'CopyButton';

export { CopyButton };
export type { CopyButtonProps, CopyButtonRenderProps };
