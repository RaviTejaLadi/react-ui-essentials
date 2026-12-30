import {
  useImperativeHandle,
  useRef,
  type MutableRefObject,
  type ReactNode,
  type RefObject,
} from 'react';

interface FileButtonRenderProps {
  onClick: () => void;
}

interface FileButtonProps<Multiple extends boolean = false> {
  /** Render-prop receiving `{ onClick }` to trigger the hidden file input. */
  children: (props: FileButtonRenderProps) => ReactNode;
  /** File selection handler receiving `File | null` or `File[]` when `multiple` is `true`. */
  onChange: (payload: Multiple extends true ? File[] : File | null) => void;
  /** Allow selecting multiple files. @default false */
  multiple?: Multiple;
  /** Accepted MIME types or extensions. */
  accept?: string;
  /** Input `name` attribute. */
  name?: string;
  /** Optional `form` attribute linking the hidden input to a form ID. */
  form?: string;
  /** Capture hint for mobile cameras. */
  capture?: 'user' | 'environment';
  /** Disables opening the picker. */
  disabled?: boolean;
  /** Ref populated with a reset callback that clears the underlying file input value. */
  resetRef?:
    RefObject<(() => void) | null> | MutableRefObject<(() => void) | null>;
}

function FileButton<Multiple extends boolean = false>({
  children,
  onChange,
  multiple,
  accept,
  name,
  form,
  capture,
  disabled = false,
  resetRef,
}: FileButtonProps<Multiple>) {
  const inputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(resetRef, () => () => {
    if (inputRef.current) inputRef.current.value = '';
  });

  const openPicker = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  return (
    <>
      {/* eslint-disable-next-line react-hooks/refs */}
      {children({ onClick: openPicker })}
      <input
        ref={inputRef}
        type="file"
        name={name}
        form={form}
        accept={accept}
        multiple={Boolean(multiple)}
        capture={capture}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden="true"
        className="win-ui-sr-only"
        onChange={(event) => {
          const files = event.target.files
            ? Array.from(event.target.files)
            : [];
          if (multiple) {
            onChange(files as Multiple extends true ? File[] : File | null);
          } else {
            onChange(
              (files[0] ?? null) as Multiple extends true ? File[] : File | null
            );
          }
        }}
      />
    </>
  );
}

FileButton.displayName = 'FileButton';

export { FileButton };
export type { FileButtonProps, FileButtonRenderProps };
