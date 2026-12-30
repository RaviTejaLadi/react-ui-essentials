import { forwardRef, type HTMLAttributes } from 'react';
import { Download, ExternalLink, FileText } from "@/internal/icons";
import { cn } from '@/utils';

interface PDFViewerProps extends HTMLAttributes<HTMLDivElement> {
  /** PDF source URL or data URI. */
  src: string;
  /** Accessible iframe title and header label. @default 'PDF document' */
  title?: string;
  /** Viewer height. @default 480 */
  height?: number | string;
  /** Initial page number fragment. */
  page?: number;
  /** Show top toolbar with download & external links. @default true */
  withToolbar?: boolean;
}

/**
 * Accessible native-browser PDFViewer with Windows Fluent 2 toolbar, download/open actions,
 * and clean scrollable `<iframe>` fallback.
 */
const PDFViewer = forwardRef<HTMLDivElement, PDFViewerProps>(
  (
    {
      className,
      src,
      title = 'PDF document',
      height = 480,
      page,
      withToolbar = true,
      ...rest
    },
    ref
  ) => {
    const iframeSrc = page ? `${src}#page=${page}` : src;
    const heightCss = typeof height === 'number' ? `${height}px` : height;

    return (
      <div
        ref={ref}
        className={cn(
          'win-ui',
          'border-border/80 bg-card shadow-win-xs flex flex-col overflow-hidden rounded-win-lg border',
          className
        )}
        {...rest}
      >
        {withToolbar ? (
          <div className="border-border/75 bg-muted/40 flex items-center justify-between gap-2 border-b px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <FileText
                className="text-danger size-4 shrink-0"
                aria-hidden="true"
              />
              <span className="text-foreground truncate text-xs font-semibold">
                {title}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <a
                href={src}
                target="_blank"
                rel="noreferrer"
                className="border-border bg-card text-foreground hover:bg-muted inline-flex h-6 items-center gap-1 rounded-win-sm border px-2 text-[11px] font-medium"
              >
                <ExternalLink className="size-3" aria-hidden="true" />
                Open
              </a>
              <a
                href={src}
                download
                className="bg-primary text-primary-foreground inline-flex h-6 items-center gap-1 rounded-win-sm px-2 text-[11px] font-medium hover:opacity-90"
              >
                <Download className="size-3" aria-hidden="true" />
                Download
              </a>
            </div>
          </div>
        ) : null}

        <div className="relative isolate overflow-hidden">
          <iframe
            src={iframeSrc}
            title={title}
            style={{ height: heightCss }}
            className="block w-full border-0 bg-white dark:bg-zinc-900"
          >
            <p className="text-muted-foreground p-4 text-sm">
              Inline PDF preview is unavailable.{' '}
              <a href={src} className="text-primary underline">
                Download {title}
              </a>
              .
            </p>
          </iframe>
        </div>
      </div>
    );
  }
);

PDFViewer.displayName = 'PDFViewer';

export { PDFViewer };
export type { PDFViewerProps };
