import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';
import { useMergedRef } from '@/hooks/useMergedRef';

type PillsInputSize = 'sm' | 'md' | 'lg';
type PillsInputVariant = 'default' | 'filled' | 'ghost';

interface PillsInputContextValue {
  inputRef: React.RefObject<HTMLInputElement | null>;
  registerInput: (node: HTMLInputElement | null) => void;
  size: PillsInputSize;
  disabled: boolean;
  invalid: boolean;
}

const PillsInputContext = React.createContext<PillsInputContextValue | null>(
  null
);

/**
 * Tailwind class generator for {@link PillsInput}.
 */
const pillsInputVariants = cva(
  [
    'flex w-full min-w-0 cursor-text items-center gap-1.5 text-foreground',
    'transition-[border-color,background-color,box-shadow] duration-150 ease-out',
    'focus-within:outline-none focus-within:ring-[3px]',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'border border-input bg-card shadow-win-xs',
          'hover:border-muted-foreground/45',
          'focus-within:border-primary focus-within:ring-ring/25',
        ].join(' '),
        filled: [
          'border border-transparent bg-muted/75',
          'hover:bg-muted',
          'focus-within:border-primary focus-within:bg-card focus-within:ring-ring/25',
        ].join(' '),
        ghost: [
          'border border-transparent bg-transparent',
          'hover:bg-muted/55',
          'focus-within:border-input focus-within:bg-card focus-within:ring-ring/25',
        ].join(' '),
      },
      size: {
        sm: 'min-h-7 rounded-[7px] px-2 py-0.5 text-xs',
        md: 'min-h-8 rounded-[7px] px-2.5 py-1 text-[13px]',
        lg: 'min-h-9 rounded-[8px] px-3 py-1 text-sm',
      },
      invalid: {
        true: 'border-danger focus-within:border-danger focus-within:ring-danger/25',
        false: '',
      },
      disabled: {
        true: 'cursor-not-allowed opacity-45 hover:border-input',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
      invalid: false,
      disabled: false,
    },
  }
);

const fieldHeights: Record<PillsInputSize, string> = {
  sm: 'h-[18px] text-xs',
  md: 'h-[22px] text-[13px]',
  lg: 'h-6 text-sm',
};

/**
 * Props for the {@link PillsInput} container component.
 */
interface PillsInputProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, 'size'>,
    Omit<VariantProps<typeof pillsInputVariants>, 'invalid' | 'disabled'> {
  /**
   * Visual surface style matching {@link Input}.
   * @default 'default'
   */
  variant?: PillsInputVariant;
  /**
   * Minimum height, padding, and text size preset.
   * @default 'md'
   */
  size?: PillsInputSize;
  /**
   * Marks the frame invalid with danger border and ring styling.
   * @default false
   */
  invalid?: boolean;
  /**
   * Disables click-to-focus and propagates disabled state to {@link PillsInputField}.
   * @default false
   */
  disabled?: boolean;
  /** Optional leading icon or adornment inside the input frame. */
  leftElement?: React.ReactNode;
  /** Optional trailing icon, counter, or clear button inside the input frame. */
  rightElement?: React.ReactNode;
  /** Extra classes applied to the wrapping token/input content region. */
  contentClassName?: string;
}

/**
 * Props for the inline {@link PillsInputField} text input.
 */
type PillsInputFieldProps = React.InputHTMLAttributes<HTMLInputElement>;

/**
 * A macOS-styled bordered input frame that holds inline {@link Pill} tokens alongside a wrapping
 * {@link PillsInputField}. Clicking anywhere on the frame focuses the text field.
 *
 * @example
 * ```tsx
 * <PillsInput>
 *   <PillGroup>
 *     <Pill withRemoveButton onRemove={handleRemove}>macOS</Pill>
 *     <PillsInput.Field placeholder="Add label..." />
 *   </PillGroup>
 * </PillsInput>
 * ```
 */
const PillsInputBase = React.forwardRef<HTMLDivElement, PillsInputProps>(
  (
    {
      children,
      className,
      contentClassName,
      variant = 'default',
      size = 'md',
      invalid = false,
      disabled = false,
      leftElement,
      rightElement,
      onClick,
      onMouseDown,
      ...props
    },
    ref
  ) => {
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    const registerInput = React.useCallback((node: HTMLInputElement | null) => {
      inputRef.current = node;
    }, []);

    const focusField = (target: EventTarget | null) => {
      if (disabled) return;
      if (target instanceof HTMLElement) {
        if (
          target.closest('button, a, select, textarea, [data-no-field-focus]')
        ) {
          return;
        }
        if (target === inputRef.current) {
          return;
        }
      }
      inputRef.current?.focus();
    };

    const contextValue = React.useMemo(
      () => ({ inputRef, registerInput, size, disabled, invalid }),
      [registerInput, size, disabled, invalid]
    );

    return (
      <PillsInputContext.Provider value={contextValue}>
        <div
          ref={ref}
          data-disabled={disabled ? '' : undefined}
          data-invalid={invalid ? '' : undefined}
          className={cn(
            'win-ui',
            pillsInputVariants({ variant, size, invalid, disabled }),
            className
          )}
          onMouseDown={(event) => {
            onMouseDown?.(event);
            if (event.defaultPrevented) return;
            const target = event.target as HTMLElement | null;
            if (
              !disabled &&
              target &&
              target !== inputRef.current &&
              !target.closest('button, a, input, select, textarea')
            ) {
              event.preventDefault();
            }
          }}
          onClick={(event) => {
            onClick?.(event);
            if (!event.defaultPrevented) {
              focusField(event.target);
            }
          }}
          {...props}
        >
          {leftElement ? (
            <span
              aria-hidden="true"
              className="text-muted-foreground flex shrink-0 items-center justify-center [&_svg]:size-[1em]"
            >
              {leftElement}
            </span>
          ) : null}

          <div
            className={cn(
              'flex min-w-0 flex-1 flex-wrap items-center gap-1',
              contentClassName
            )}
          >
            {children}
          </div>

          {rightElement ? (
            <span className="flex shrink-0 items-center gap-0.5">
              {rightElement}
            </span>
          ) : null}
        </div>
      </PillsInputContext.Provider>
    );
  }
);

/**
 * Borderless inline `<input>` designed to sit beside {@link Pill} tokens inside {@link PillsInput}.
 */
const PillsInputField = React.forwardRef<
  HTMLInputElement,
  PillsInputFieldProps
>(
  (
    {
      className,
      disabled,
      'aria-invalid': ariaInvalidProp,
      type = 'text',
      ...props
    },
    ref
  ) => {
    const context = React.useContext(PillsInputContext);
    const localRef = React.useRef<HTMLInputElement>(null);
    const mergedRef = useMergedRef(localRef, ref);

    const registerInput = context?.registerInput;

    React.useEffect(() => {
      if (!registerInput) return;
      registerInput(localRef.current);
      return () => registerInput(null);
    }, [registerInput]);

    const resolvedSize: PillsInputSize = context?.size ?? 'md';
    const resolvedDisabled = disabled ?? context?.disabled ?? false;
    const resolvedInvalid =
      ariaInvalidProp ?? (context?.invalid ? true : undefined);

    return (
      <input
        ref={mergedRef}
        type={type}
        disabled={resolvedDisabled}
        aria-invalid={resolvedInvalid}
        className={cn(
          'win-ui-inline-input min-w-[4rem] flex-1 appearance-none border-0 bg-transparent p-0 font-normal text-foreground shadow-none outline-none placeholder:text-muted-foreground',
          'disabled:cursor-not-allowed',
          fieldHeights[resolvedSize],
          className
        )}
        {...props}
      />
    );
  }
);

PillsInputBase.displayName = 'PillsInput';
PillsInputField.displayName = 'PillsInputField';

const PillsInput = Object.assign(PillsInputBase, { Field: PillsInputField });

export { PillsInput, PillsInputField, pillsInputVariants };
export type {
  PillsInputProps,
  PillsInputFieldProps,
  PillsInputSize,
  PillsInputVariant,
};
