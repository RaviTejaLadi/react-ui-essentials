import { forwardRef, type HTMLAttributes } from 'react';
import {
  Download,
  ExternalLink,
  FileAudio,
  FileCode,
  FileImage,
  FileText,
  FileVideo,
  File as FileIcon,
} from "@/internal/icons";
import { cn } from '@/utils';

interface FilePreviewProps extends HTMLAttributes<HTMLDivElement> {
  /** Source URL of the file. */
  src: string;
  /** File display name. */
  name: string;
  /** Optional MIME type hint. */
  mimeType?: string;
  /** Optional file size label (e.g. `2.4 MB`). */
  sizeLabel?: string;
  /** Show inline preview when supported (image/video/audio/pdf). @default true */
  inline?: boolean;
}

type DetectedKind = 'image' | 'video' | 'audio' | 'pdf' | 'code' | 'other';

function detectFileKind(name: string, mimeType?: string): DetectedKind {
  const mime = (mimeType ?? '').toLowerCase();
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (mime.startsWith('image/') || /^(png|jpe?g|gif|webp|svg|avif)$/.test(ext))
    return 'image';
  if (mime.startsWith('video/') || /^(mp4|webm|mov|ogg)$/.test(ext))
    return 'video';
  if (mime.startsWith('audio/') || /^(mp3|wav|m4a|aac|flac|opus)$/.test(ext))
    return 'audio';
  if (mime === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (/^(json|ts|tsx|js|jsx|css|html|md|txt|csv)$/.test(ext)) return 'code';
  return 'other';
}

const KIND_ICON: Record<DetectedKind, typeof FileIcon> = {
  image: FileImage,
  video: FileVideo,
  audio: FileAudio,
  pdf: FileText,
  code: FileCode,
  other: FileIcon,
};

/**
 * Automatic MIME/extension FilePreview card rendering inline image, video, audio, or PDF previews
 * alongside download and open-in-new-tab actions.
 */
const FilePreview = forwardRef<HTMLDivElement, FilePreviewProps>(
  (
    { className, src, name, mimeType, sizeLabel, inline = true, ...rest },
    ref
  ) => {
    const kind = detectFileKind(name, mimeType);
    const Icon = KIND_ICON[kind];

    return (
      <div
        ref={ref}
        className={cn(
          'win-ui',
          'border-border/80 bg-card shadow-win-xs overflow-hidden rounded-win-lg border',
          className
        )}
        {...rest}
      >
        <div className="border-border/70 bg-muted/35 flex items-center justify-between gap-2 border-b px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <Icon className="text-primary size-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-foreground truncate text-xs font-semibold">
                {name}
              </p>
              {sizeLabel || mimeType ? (
                <p className="text-muted-foreground truncate font-mono text-[10.5px]">
                  {[mimeType, sizeLabel].filter(Boolean).join(' · ')}
                </p>
              ) : null}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <a
              href={src}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open ${name}`}
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-7 items-center justify-center rounded-md"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
            <a
              href={src}
              download={name}
              aria-label={`Download ${name}`}
              className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex size-7 items-center justify-center rounded-md"
            >
              <Download className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        {inline ? (
          <div className="p-3">
            {kind === 'image' ? (
              <img
                src={src}
                alt={name}
                className="max-h-72 w-full rounded-win-md object-contain"
              />
            ) : kind === 'video' ? (
              <video
                src={src}
                controls
                playsInline
                className="max-h-72 w-full rounded-win-md"
              />
            ) : kind === 'audio' ? (
              <audio src={src} controls className="w-full" />
            ) : kind === 'pdf' ? (
              <iframe
                src={src}
                title={name}
                className="border-border/70 h-72 w-full rounded-win-md border"
              />
            ) : (
              <div className="text-muted-foreground flex flex-col items-center gap-1.5 py-6 text-center text-xs">
                <Icon className="size-8 opacity-60" aria-hidden="true" />
                <span>Preview unavailable for this file type</span>
              </div>
            )}
          </div>
        ) : null}
      </div>
    );
  }
);

FilePreview.displayName = 'FilePreview';

export { FilePreview };
export type { FilePreviewProps };
