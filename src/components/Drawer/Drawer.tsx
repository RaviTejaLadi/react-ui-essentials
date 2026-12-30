import React, { useEffect } from "react";
import CloseButton from "../CloseButton/CloseButton";
import { cn } from "../../utils/cn";
import type { WinPlacement } from "../../types/common";

export interface DrawerProps extends React.HTMLAttributes<HTMLDivElement> {
  isOpen: boolean;
  onClose: () => void;
  position?: WinPlacement;
  width?: string;
  height?: string;
}

const positionClasses: Record<WinPlacement, string> = {
  right: "inset-y-0 right-0 h-full w-80 max-w-[90vw] border-l",
  left: "inset-y-0 left-0 h-full w-80 max-w-[90vw] border-r",
  top: "inset-x-0 top-0 w-full h-72 max-h-[85vh] border-b",
  bottom: "inset-x-0 bottom-0 w-full h-72 max-h-[85vh] border-t",
};

const DrawerHeader: React.FC<
  React.HTMLAttributes<HTMLDivElement> & { closeButton?: boolean; onClose?: () => void }
> = ({ closeButton = false, onClose, className, children, ...rest }) => (
  <div
    className={cn(
      "flex items-center justify-between gap-3 border-b border-win-divider px-5 py-3.5",
      className
    )}
    {...rest}
  >
    <div className="min-w-0 flex-1">{children}</div>
    {closeButton && <CloseButton onClick={onClose} />}
  </div>
);

const DrawerTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  children,
  ...rest
}) => (
  <h2 className={cn("font-win-display text-base font-semibold text-win-text", className)} {...rest}>
    {children}
  </h2>
);

const DrawerBody: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("min-h-0 flex-1 overflow-y-auto px-5 py-4 text-sm text-win-text", className)} {...rest}>
    {children}
  </div>
);

const DrawerFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div
    className={cn(
      "flex items-center justify-end gap-2 border-t border-win-divider bg-win-layer-alt/60 px-5 py-3",
      className
    )}
    {...rest}
  >
    {children}
  </div>
);

export const Drawer: React.FC<DrawerProps> & {
  Header: typeof DrawerHeader;
  Title: typeof DrawerTitle;
  Body: typeof DrawerBody;
  Footer: typeof DrawerFooter;
} = ({ isOpen, onClose, position = "right", width, height, style, className, children, ...rest }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50" role="presentation">
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        className={cn(
          "win-acrylic animate-win-fade-in fixed z-10 flex flex-col border-win-stroke shadow-win-dialog",
          positionClasses[position],
          className
        )}
        style={{
          ...(position === "left" || position === "right" ? { width } : { height }),
          ...style,
        }}
        {...rest}
      >
        {children}
      </aside>
    </div>
  );
};

Drawer.Header = DrawerHeader;
Drawer.Title = DrawerTitle;
Drawer.Body = DrawerBody;
Drawer.Footer = DrawerFooter;

export default Drawer;
