import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type HTMLAttributes,
} from 'react';
import { File as FileIcon, Trash2, UploadCloud } from "@/internal/icons";
import { cn } from '@/utils';

interface UploadPreviewItem {
  id: string;
  file: File;
  url: string | null;
  progress?: number;
}

interface UploadPreviewProps extends HTMLAttributes<HTMLDivElement> {
  /** Accepted MIME types / extensions. */
  accept?: string;
  /** Allow multiple files. @default true */
  multiple?: boolean;
  /** Callback fired whenever the selected file list updates. */
  onFilesChange?: (files: File[]) => void;
  /** Optional helper hint below drop prompt. */
  hint?: string;
  /** Optional progress overrides keyed by file name. */
  progressMap?: Record<string, number>;
  /** Disabled state. @default false */
  disabled?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Drag-and-drop UploadPreview zone with image thumbnails, progress bars, removal controls,
 * and automatic `URL.revokeObjectURL` cleanup.
 */
const UploadPreview = forwardRef<HTMLDivElement, UploadPreviewProps>(
  (
    {
      className,
      accept,
      multiple = true,
      onFilesChange,
      hint = 'PNG, JPG, PDF, or video files',
      progressMap,
      disabled = false,
      ...rest
    },
    ref
  ) => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [dragging, setDragging] = useState(false);
    const [items, setItems] = useState<UploadPreviewItem[]>([]);
    const urlsRef = useRef<Set<string>>(new Set());

    useEffect(() => {
      const urls = urlsRef.current;
      return () => {
        urls.forEach((url) => URL.revokeObjectURL(url));
        urls.clear();
      };
    }, []);

    const addFiles = (fileList: FileList | null) => {
      if (!fileList || fileList.length === 0 || disabled) return;
      const incoming = Array.from(fileList).map((file, idx) => {
        const isVisual = file.type.startsWith('image/');
        const url =
          isVisual && typeof URL.createObjectURL === 'function'
            ? URL.createObjectURL(file)
            : null;
        if (url) urlsRef.current.add(url);
        return {
          id: `${file.name}-${file.size}-${Date.now()}-${idx}`,
          file,
          url,
        };
      });
      setItems((prev) => {
        const next = multiple ? [...prev, ...incoming] : incoming;
        if (!multiple) {
          prev.forEach((old) => {
            if (old.url) {
              URL.revokeObjectURL(old.url);
              urlsRef.current.delete(old.url);
            }
          });
        }
        onFilesChange?.(next.map((i) => i.file));
        return next;
      });
    };

    const removeItem = (id: string) => {
      setItems((prev) => {
        const target = prev.find((i) => i.id === id);
        if (target?.url) {
          URL.revokeObjectURL(target.url);
          urlsRef.current.delete(target.url);
        }
        const next = prev.filter((i) => i.id !== id);
        onFilesChange?.(next.map((i) => i.file));
        return next;
      });
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      setDragging(false);
      addFiles(e.dataTransfer.files);
    };

    return (
      <div
        ref={ref}
        className={cn('win-ui', 'space-y-3', className)}
        {...rest}
      >
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label="Upload files"
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={(e) => {
            if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center rounded-win-lg border border-dashed px-6 py-8 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45',
            dragging
              ? 'border-primary bg-primary-soft/50'
              : 'border-border bg-muted/25 hover:bg-muted/45',
            disabled && 'cursor-not-allowed opacity-45'
          )}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            multiple={multiple}
            disabled={disabled}
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = '';
            }}
            className="win-ui-sr-only"
          />
          <UploadCloud
            className="text-primary mb-2 size-7"
            aria-hidden="true"
          />
          <p className="text-foreground text-sm font-medium">
            Drop files here or click to browse
          </p>
          {hint ? (
            <p className="text-muted-foreground mt-1 text-xs">{hint}</p>
          ) : null}
        </div>

        {items.length > 0 ? (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {items.map((item) => {
              const progress = progressMap?.[item.file.name];
              return (
                <li
                  key={item.id}
                  className="border-border/80 bg-card shadow-win-xs flex items-center gap-3 rounded-win-md border p-2.5"
                >
                  <div className="bg-muted flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-win-sm">
                    {item.url ? (
                      <img
                        src={item.url}
                        alt={item.file.name}
                        className="size-full object-cover"
                      />
                    ) : (
                      <FileIcon
                        className="text-muted-foreground size-5"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-foreground truncate text-xs font-medium">
                      {item.file.name}
                    </p>
                    <p className="text-muted-foreground font-mono text-[11px] tabular-nums">
                      {formatBytes(item.file.size)}
                    </p>
                    {progress !== undefined ? (
                      <div className="bg-muted h-1 w-full overflow-hidden rounded-full">
                        <div
                          style={{
                            width: `${Math.max(0, Math.min(100, progress))}%`,
                          }}
                          className="bg-primary h-full transition-all duration-200"
                        />
                      </div>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => removeItem(item.id)}
                    className="text-muted-foreground hover:bg-danger/10 hover:text-danger inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors"
                  >
                    <Trash2 className="size-3.5" aria-hidden="true" />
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

UploadPreview.displayName = 'UploadPreview';

export { UploadPreview };
export type { UploadPreviewProps, UploadPreviewItem };
