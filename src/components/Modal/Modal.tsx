import React, { createContext, useContext, useEffect, useId, useRef } from "react";
import CloseButton from "../CloseButton/CloseButton";
import { cn } from "../../utils/cn";

const ModalContext = createContext<{ titleId: string; onClose?: () => void }>({ titleId: "" });

const modalSizes = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-2xl",
  xxl: "max-w-4xl",
  fullscreen: "max-w-[96vw] h-[92vh]",
};

export interface ModalProps {
  openModal: boolean;
  onClose?: () => void;
  size?: keyof typeof modalSizes;
  position?: "center" | "top";
  dismissOnBackdrop?: boolean;
  className?: string;
  children: React.ReactNode;
}

const ModalHeader: React.FC<
  React.HTMLAttributes<HTMLDivElement> & { closeButton?: boolean; onClose?: () => void }
> = ({ closeButton = true, onClose, className, children, ...rest }) => {
  const ctx = useContext(ModalContext);
  const handleClose = onClose ?? ctx.onClose;
  return (
    <div
      className={cn("flex items-start justify-between gap-4 border-b border-win-divider px-6 pb-4 pt-5", className)}
      {...rest}
    >
      <div className="min-w-0 flex-1">{children}</div>
      {closeButton && handleClose && <CloseButton size="sm" onClick={handleClose} />}
    </div>
  );
};

const ModalTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  children,
  ...rest
}) => {
  const { titleId } = useContext(ModalContext);
  return (
    <h2
      id={titleId}
      className={cn("font-win-display text-[20px] font-semibold leading-snug text-win-text", className)}
      {...rest}
    >
      {children}
    </h2>
  );
};

const ModalBody: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("max-h-[65vh] overflow-y-auto px-6 py-4 text-sm text-win-text-secondary", className)} {...rest}>
    {children}
  </div>
);

const ModalFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div
    className={cn(
      "flex flex-wrap items-center justify-end gap-2 rounded-b-win-lg border-t border-win-divider bg-win-layer-alt/80 px-6 py-4",
      className
    )}
    {...rest}
  >
    {children}
  </div>
);

/**
 * Windows 11 ContentDialog built on native `<dialog>` with `showModal()`,
 * `overscroll-behavior: contain`, native `Esc` handling, and light-dismiss fallback.
 */
export const Modal: React.FC<ModalProps> & {
  Header: typeof ModalHeader;
  Title: typeof ModalTitle;
  Body: typeof ModalBody;
  Footer: typeof ModalFooter;
} = ({
  openModal,
  onClose,
  size = "md",
  position = "center",
  dismissOnBackdrop = true,
  className,
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (openModal && !dialog.open) {
      dialog.showModal();
    } else if (!openModal && dialog.open) {
      dialog.close();
    }
  }, [openModal]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCloseEvent = () => {
      dialog.returnValue = "";
      onClose?.();
    };

    dialog.addEventListener("close", handleCloseEvent);
    return () => dialog.removeEventListener("close", handleCloseEvent);
  }, [onClose]);

  const isOutsideDialog = (e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  return (
    <ModalContext.Provider value={{ titleId, onClose }}>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: dismissOnBackdrop ? "any" : "closerequest" } as Record<string, string>)}
        onPointerDown={(e) => {
          if (!dismissOnBackdrop || !dialogRef.current) return;
          pressedOutsideRef.current = isOutsideDialog(e, dialogRef.current);
        }}
        onPointerUp={(e) => {
          if (!dismissOnBackdrop || !dialogRef.current) return;
          if (pressedOutsideRef.current && isOutsideDialog(e, dialogRef.current)) {
            dialogRef.current.close();
          }
          pressedOutsideRef.current = false;
        }}
        className={cn(
          "win-dialog font-win m-auto w-[calc(100%-2rem)] overflow-hidden rounded-win-lg border border-win-stroke bg-win-solid p-0 text-win-text shadow-win-dialog backdrop:bg-black/40 open:animate-win-fade-in",
          position === "top" && "mt-16",
          modalSizes[size],
          className
        )}
      >
        <div className="flex h-full flex-col">{children}</div>
      </dialog>
    </ModalContext.Provider>
  );
};

Modal.Header = ModalHeader;
Modal.Title = ModalTitle;
Modal.Body = ModalBody;
Modal.Footer = ModalFooter;

export default Modal;
