import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
} from 'react';
import { MonitorUp, Square } from "@/internal/icons";
import { cn } from '@/utils';

interface ScreenCaptureProps extends HTMLAttributes<HTMLDivElement> {
  /** Callback fired with recorded Blob and object URL when recording stops. */
  onRecordingComplete?: (blob: Blob, url: string) => void;
  /** Capture audio along with screen video when supported. @default false */
  includeAudio?: boolean;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * ScreenCapture recorder using `getDisplayMedia` and `MediaRecorder`, with elapsed timer,
 * automatic track stop, ObjectURL revocation on cleanup, and clear unsupported/denied fallbacks.
 */
const ScreenCapture = forwardRef<HTMLDivElement, ScreenCaptureProps>(
  ({ className, onRecordingComplete, includeAudio = false, ...rest }, ref) => {
    const streamRef = useRef<MediaStream | null>(null);
    const recorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<Blob[]>([]);
    const timerRef = useRef<number | null>(null);
    const previewUrlRef = useRef<string | null>(null);

    const [recording, setRecording] = useState(false);
    const [elapsed, setElapsed] = useState(0);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const stopStream = () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };

    useEffect(() => {
      return () => {
        if (recorderRef.current?.state === 'recording') {
          recorderRef.current.stop();
        }
        stopStream();
        if (previewUrlRef.current) {
          URL.revokeObjectURL(previewUrlRef.current);
        }
      };
    }, []);

    const startRecording = async () => {
      setError(null);
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getDisplayMedia ||
        typeof MediaRecorder === 'undefined'
      ) {
        setError('Screen recording is not supported in this browser.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: includeAudio,
        });
        streamRef.current = stream;
        chunksRef.current = [];
        const recorder = new MediaRecorder(stream);
        recorderRef.current = recorder;

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) chunksRef.current.push(event.data);
        };

        recorder.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: 'video/webm' });
          if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
          }
          const url = URL.createObjectURL(blob);
          previewUrlRef.current = url;
          setPreviewUrl(url);
          setRecording(false);
          stopStream();
          onRecordingComplete?.(blob, url);
        };

        stream.getVideoTracks()[0]?.addEventListener('ended', () => {
          if (recorder.state === 'recording') recorder.stop();
        });

        recorder.start();
        setElapsed(0);
        setRecording(true);
        timerRef.current = window.setInterval(() => {
          setElapsed((s) => s + 1);
        }, 1000);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Screen capture permission was denied.'
        );
      }
    };

    const stopRecording = () => {
      if (recorderRef.current?.state === 'recording') {
        recorderRef.current.stop();
      } else {
        stopStream();
        setRecording(false);
      }
    };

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
        <div className="bg-muted/40 flex aspect-video w-full items-center justify-center overflow-hidden">
          {previewUrl && !recording ? (
            <video
              src={previewUrl}
              controls
              playsInline
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="text-muted-foreground flex flex-col items-center gap-2 p-6 text-center text-xs">
              <MonitorUp
                className={cn(
                  'size-8 opacity-60',
                  recording && 'text-danger animate-pulse'
                )}
                aria-hidden="true"
              />
              <p>
                {recording
                  ? `Recording screen… ${formatDuration(elapsed)}`
                  : 'Ready to record your screen'}
              </p>
            </div>
          )}
        </div>
        <div className="border-border/75 flex items-center justify-between gap-2 border-t px-3 py-2.5">
          {!recording ? (
            <button
              type="button"
              onClick={startRecording}
              className="bg-primary text-primary-foreground inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-win-sm px-3 text-xs font-medium hover:opacity-90"
            >
              <MonitorUp className="size-3.5" aria-hidden="true" />
              {previewUrl ? 'Record Again' : 'Start Recording'}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="bg-danger text-danger-foreground inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-win-sm px-3 text-xs font-medium hover:opacity-90"
            >
              <Square className="size-3" aria-hidden="true" />
              Stop ({formatDuration(elapsed)})
            </button>
          )}
          {previewUrl && !recording ? (
            <a
              href={previewUrl}
              download="screen-recording.webm"
              className="text-primary text-xs font-medium hover:underline"
            >
              Download WebM
            </a>
          ) : null}
        </div>
        {error ? (
          <p role="alert" className="text-danger px-3 pb-2.5 text-xs">
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

ScreenCapture.displayName = 'ScreenCapture';

export { ScreenCapture };
export type { ScreenCaptureProps };
