import { forwardRef, useState, type ReactNode } from 'react';
import { Pipette } from "@/internal/icons";
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';
import { Label } from '@/components/Label';
import { Input, type InputProps } from '@/components/Input';
import { Popover, PopoverDropdown, PopoverTarget } from '@/components/Popover';
import { ColorPicker } from '@/components/ColorPicker';

interface ColorInputProps extends Omit<
  InputProps,
  'value' | 'defaultValue' | 'onChange'
> {
  /** Controlled color string (e.g. `#007aff`). */
  value?: string;
  /** Uncontrolled initial color. @default '#007aff' */
  defaultValue?: string;
  /** Change callback emitting hex color string. */
  onChange?: (color: string) => void;
  /** Preset swatches forwarded to the dropdown ColorPicker. */
  swatches?: string[];
  /** Show EyeDropper button when browser supports it. @default true */
  withEyeDropper?: boolean;
  /** Field label. */
  label?: ReactNode;
  /** Helper description. */
  description?: ReactNode;
  /** Error text. */
  error?: ReactNode;
  /** Outer wrapper class. */
  fieldClassName?: string;
}

interface EyeDropperResult {
  sRGBHex: string;
}

interface EyeDropperConstructor {
  new (): { open: () => Promise<EyeDropperResult> };
}

/**
 * Hex color input paired with a swatch preview trigger, popover {@link ColorPicker},
 * and progressive EyeDropper API support.
 */
const ColorInput = forwardRef<HTMLInputElement, ColorInputProps>(
  (
    {
      id,
      value: valueProp,
      defaultValue = '#007aff',
      onChange,
      swatches,
      withEyeDropper = true,
      label,
      description,
      error,
      required,
      disabled,
      invalid,
      size = 'md',
      fieldClassName,
      'aria-describedby': ariaDescribedByProp,
      ...rest
    },
    ref
  ) => {
    const autoId = useStableId('win-color-input');
    const inputId = id ?? autoId;
    const isControlled = valueProp !== undefined;
    const [internalVal, setInternalVal] = useState(defaultValue);
    const current = isControlled ? valueProp : internalVal;

    const canEyeDrop =
      withEyeDropper && typeof window !== 'undefined' && 'EyeDropper' in window;

    const commit = (next: string) => {
      if (!isControlled) setInternalVal(next);
      onChange?.(next);
    };

    const handleEyeDropper = async () => {
      if (!canEyeDrop) return;
      try {
        const Ctor = (
          window as unknown as { EyeDropper: EyeDropperConstructor }
        ).EyeDropper;
        const result = await new Ctor().open();
        if (result?.sRGBHex) commit(result.sRGBHex);
      } catch {
        // User cancelled eyedropper
      }
    };

    const descId = description ? `${inputId}-desc` : undefined;
    const errId = error ? `${inputId}-err` : undefined;
    const describedBy =
      [ariaDescribedByProp, descId, errId].filter(Boolean).join(' ') ||
      undefined;

    return (
      <div
        className={cn('win-ui', 'w-full min-w-0 space-y-1.5', fieldClassName)}
      >
        {label ? (
          <Label
            htmlFor={inputId}
            size={size === 'xl' ? 'lg' : size}
            required={required}
            disabled={disabled}
          >
            {label}
          </Label>
        ) : null}
        {description ? (
          <p id={descId} className="text-muted-foreground text-xs leading-snug">
            {description}
          </p>
        ) : null}
        <div className="flex items-center gap-2">
          <Popover position="bottom-start">
            <PopoverTarget>
              <button
                type="button"
                disabled={disabled}
                aria-label={`Pick color (current ${current})`}
                className={cn(
                  'win-control-surface inline-flex shrink-0 cursor-pointer items-center justify-center rounded-win-sm p-1 transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-win-focus disabled:cursor-not-allowed disabled:opacity-45',
                  size === 'xs'
                    ? 'size-7'
                    : size === 'sm'
                      ? 'size-8'
                      : size === 'lg'
                        ? 'size-10'
                        : size === 'xl'
                          ? 'size-11'
                          : 'size-9'
                )}
              >
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: current }}
                  className="border-black/15 size-full rounded-win-sm border"
                />
              </button>
            </PopoverTarget>
            <PopoverDropdown className="w-auto border-0 bg-transparent p-0 shadow-none backdrop-blur-none">
              <ColorPicker
                value={current}
                swatches={swatches}
                onChange={commit}
              />
            </PopoverDropdown>
          </Popover>

          <Input
            ref={ref}
            id={inputId}
            size={size}
            required={required}
            disabled={disabled}
            invalid={Boolean(invalid || error)}
            value={current}
            className="min-w-0 flex-1 font-mono uppercase"
            onChange={(e) => commit(e.target.value)}
            aria-describedby={describedBy}
            {...rest}
          />

          {canEyeDrop ? (
            <button
              type="button"
              disabled={disabled}
              onClick={handleEyeDropper}
              aria-label="Sample color from screen"
              className={cn(
                'win-control-surface text-muted-foreground hover:bg-win-control-hover hover:text-foreground inline-flex shrink-0 cursor-pointer items-center justify-center rounded-win-sm transition-[border-color,box-shadow,background-color,color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-win-focus disabled:cursor-not-allowed disabled:opacity-45',
                size === 'xs'
                  ? 'size-7'
                  : size === 'sm'
                    ? 'size-8'
                    : size === 'lg'
                      ? 'size-10'
                      : size === 'xl'
                        ? 'size-11'
                        : 'size-9'
              )}
            >
              <Pipette className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        {error ? (
          <p
            id={errId}
            role="alert"
            className="text-danger text-xs font-medium leading-snug"
          >
            {error}
          </p>
        ) : null}
      </div>
    );
  }
);

ColorInput.displayName = 'ColorInput';

export { ColorInput };
export type { ColorInputProps };
