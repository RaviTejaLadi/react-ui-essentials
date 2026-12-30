import {
  forwardRef,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Download } from "@/internal/icons";
import { cn } from '@/utils';

type DownloadData =
  string | Blob | (() => string | Blob | Promise<string | Blob>);

interface DownloadTriggerProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children'
> {
  /** URL string, raw text, Blob, or async factory returning data to download. */
  data: DownloadData;
  /** Suggested filename for the downloaded file. */
  filename: string;
  /** MIME type when `data` is raw text (ignored for Blob or URL). */
  mimeType?: string;
  /** Optional custom button contents. */
  children?: ReactNode;
}

const DownloadTrigger = forwardRef<HTMLButtonElement, DownloadTriggerProps>(
  (
    {
      className,
      data,
      filename,
      mimeType = 'text/plain;charset=utf-8',
      children,
      onClick,
      type = 'button',
      ...rest
    },
    ref
  ) => {
    const handleDownload = async (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented || typeof document === 'undefined') return;

      const resolved = typeof data === 'function' ? await data() : data;
      let href = '';
      let shouldRevoke = false;

      if (resolved instanceof Blob) {
        href = URL.createObjectURL(resolved);
        shouldRevoke = true;
      } else if (
        typeof resolved === 'string' &&
        /^(https?:|blob:|data:|\/)/i.test(resolved)
      ) {
        href = resolved;
      } else {
        const blob = new Blob([String(resolved)], { type: mimeType });
        href = URL.createObjectURL(blob);
        shouldRevoke = true;
      }

      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.download = filename;
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      if (shouldRevoke) {
        window.setTimeout(() => URL.revokeObjectURL(href), 1000);
      }
    };

    return (
      <button
        ref={ref}
        type={type}
        onClick={(e) => {
          void handleDownload(e);
        }}
        className={cn(
          'win-ui',
          'border-input bg-card text-foreground shadow-win-xs inline-flex h-8 items-center gap-1.5 rounded-win-sm border px-3 text-[13px] font-medium transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/35 disabled:pointer-events-none disabled:opacity-45',
          className
        )}
        {...rest}
      >
        {children ?? (
          <>
            <Download className="size-3.5" aria-hidden="true" />
            <span>Download</span>
          </>
        )}
      </button>
    );
  }
);

DownloadTrigger.displayName = 'DownloadTrigger';

export { DownloadTrigger };
export type { DownloadTriggerProps, DownloadData };
