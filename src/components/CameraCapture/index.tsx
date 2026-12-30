import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
} from 'react';
import { Camera, RefreshCw, Square, Video } from "@/internal/icons";
import { cn } from '@/utils';

interface CameraCaptureProps extends HTMLAttributes<HTMLDivElement> {
  /** Callback fired with captured PNG data URL. */
  onCapture?: (dataUrl: string) => void;
  /** Video constraints. @default { facingMode: 'user' } */
  facingMode?: 'user' | 'environment';
}

/**
 * Live CameraCapture component using `navigator.mediaDevices.getUserMedia`, with automatic
 * track cleanup on unmount/stop, PNG snapshot capture, and graceful permission/support fallbacks.
 */
const CameraCapture = forwardRef<HTMLDivElement, CameraCaptureProps>(
  ({ className, onCapture, facingMode = 'user', ...rest }, ref) => {
    const videoRef = useRef<HTMLVideoElement | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [active, setActive] = useState(false);
    const [snapshot, setSnapshot] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const stopTracks = () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setActive(false);
    };

    useEffect(() => stopTracks, []);

    const startCamera = async () => {
      setError(null);
      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices?.getUserMedia
      ) {
        setError('Camera capture is not supported in this browser.');
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play?.();
        }
        setSnapshot(null);
        setActive(true);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Camera access was denied or unavailable.'
        );
      }
    };

    const takeSnapshot = () => {
      const video = videoRef.current;
      if (!video) return;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 360;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/png');
      setSnapshot(dataUrl);
      onCapture?.(dataUrl);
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
        <div className="bg-muted/40 relative flex aspect-video w-full items-center justify-center overflow-hidden">
          {snapshot ? (
            <img
              src={snapshot}
              alt="Captured photo"
              className="h-full w-full object-cover"
            />
          ) : (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={cn('h-full w-full object-cover', !active && 'hidden')}
            />
          )}
          {!active && !snapshot ? (
            <div className="text-muted-foreground flex flex-col items-center gap-2 p-6 text-center text-xs">
              <Video className="size-8 opacity-60" aria-hidden="true" />
              <p>Camera preview is stopped</p>
            </div>
          ) : null}
        </div>
        <div className="border-border/75 flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2.5">
          <div className="flex items-center gap-2">
            {!active ? (
              <button
                type="button"
                onClick={startCamera}
                className="bg-primary text-primary-foreground inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-win-sm px-3 text-xs font-medium hover:opacity-90"
              >
                <Camera className="size-3.5" aria-hidden="true" />
                {snapshot ? 'Retake' : 'Start Camera'}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={takeSnapshot}
                  className="bg-primary text-primary-foreground inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-win-sm px-3 text-xs font-medium hover:opacity-90"
                >
                  <Camera className="size-3.5" aria-hidden="true" />
                  Capture
                </button>
                <button
                  type="button"
                  onClick={stopTracks}
                  className="border-border bg-card text-foreground hover:bg-muted inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-win-sm border px-3 text-xs font-medium"
                >
                  <Square className="size-3" aria-hidden="true" />
                  Stop
                </button>
              </>
            )}
          </div>
          {snapshot ? (
            <button
              type="button"
              onClick={() => setSnapshot(null)}
              className="text-muted-foreground hover:text-foreground inline-flex h-7 cursor-pointer items-center gap-1 text-xs"
            >
              <RefreshCw className="size-3" aria-hidden="true" />
              Clear
            </button>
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

CameraCapture.displayName = 'CameraCapture';

export { CameraCapture };
export type { CameraCaptureProps };
