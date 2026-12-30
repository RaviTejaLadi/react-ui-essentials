import React, { useEffect } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from "@/internal/icons";
import CloseButton from "../CloseButton/CloseButton";
import { cn } from "../../utils/cn";

export type ToastVariant = "default" | "info" | "success" | "warning" | "danger";

export type ToastPosition =
  | "top-right"
  | "top-center"
  | "top-left"
  | "bottom-right"
  | "bottom-center"
  | "bottom-left";

export interface ToastItem {
  id: number;
  variant: ToastVariant;
  message: React.ReactNode;
  title?: React.ReactNode;
  autoClose?: number | false;
}

let toastSeq = 0;

export interface ShowToastOptions {
  setToasts: React.Dispatch<React.SetStateAction<ToastItem[]>>;
  title?: React.ReactNode;
  autoClose?: number | false;
}

export function showToast(
  variant: ToastVariant,
  message: React.ReactNode,
  options: ShowToastOptions
): number {
  const id = ++toastSeq;
  const item: ToastItem = {
    id,
    variant,
    message,
    title: options.title,
    autoClose: options.autoClose ?? 4500,
  };
  options.setToasts((prev) => [...prev, item]);
  return id;
}

const toastAccentBorder: Record<ToastVariant, string> = {
  default: "border-l-win-accent",
  info: "border-l-win-info",
  success: "border-l-win-success",
  warning: "border-l-win-warning",
  danger: "border-l-win-danger",
};

const toastIcons: Record<ToastVariant, React.ComponentType<{ className?: string }>> = {
  default: Info,
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
};

const toastIconColors: Record<ToastVariant, string> = {
  default: "text-win-accent",
  info: "text-win-info",
  success: "text-win-success",
  warning: "text-win-warning",
  danger: "text-win-danger",
};

const ToastCard: React.FC<{
  toast: ToastItem;
  showClose: boolean;
  onClose: (id: number) => void;
}> = ({ toast, showClose, onClose }) => {
  useEffect(() => {
    if (!toast.autoClose) return;
    const t = window.setTimeout(() => onClose(toast.id), toast.autoClose);
    return () => window.clearTimeout(t);
  }, [toast.id, toast.autoClose, onClose]);

  const Icon = toastIcons[toast.variant];

  return (
    <div
      role="status"
      className={cn(
        "win-acrylic animate-win-toast-in pointer-events-auto flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-win-md border border-l-[3px] border-win-stroke px-3.5 py-3 text-sm text-win-text shadow-win-flyout",
        toastAccentBorder[toast.variant]
      )}
    >
      <Icon className={cn("mt-0.5 h-4 w-4 shrink-0", toastIconColors[toast.variant])} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {toast.title && <div className="text-[13.5px] font-semibold leading-snug">{toast.title}</div>}
        <div className="text-[13px] leading-snug text-win-text-secondary">{toast.message}</div>
      </div>
      {showClose && <CloseButton size="xs" onClick={() => onClose(toast.id)} aria-label="Dismiss notification" />}
    </div>
  );
};

const positionMap: Record<ToastPosition, string> = {
  "top-right": "top-4 right-4 items-end",
  "top-center": "top-4 left-1/2 -translate-x-1/2 items-center",
  "top-left": "top-4 left-4 items-start",
  "bottom-right": "bottom-4 right-4 items-end",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 items-center",
  "bottom-left": "bottom-4 left-4 items-start",
};

export interface ToastContainerProps {
  toasts: ToastItem[];
  setToasts: React.Dispatch<React.SetStateAction<ToastItem[]>>;
  position?: ToastPosition;
  showClose?: boolean;
  className?: string;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  setToasts,
  position = "bottom-right",
  showClose = true,
  className,
}) => {
  const handleClose = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className={cn(
        "pointer-events-none fixed z-[60] flex flex-col gap-2",
        positionMap[position],
        className
      )}
    >
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} showClose={showClose} onClose={handleClose} />
      ))}
    </div>
  );
};
