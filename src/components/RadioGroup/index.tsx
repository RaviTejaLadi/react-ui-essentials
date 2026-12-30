import {
  createContext,
  forwardRef,
  useContext,
  useMemo,
  useState,
  type FieldsetHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { cn } from '@/utils';
import { useStableId } from '@/hooks/useStableId';

type RadioSize = 'sm' | 'md' | 'lg';
type RadioVariant = 'default' | 'card';
interface RadioGroupContextValue {
  name: string;
  value?: string;
  onSelect: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  size: RadioSize;
  variant: RadioVariant;
  required?: boolean;
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null);

const useRadioGroup = () => {
  const ctx = useContext(RadioGroupContext);
  if (!ctx) {
    throw new Error('RadioGroupItem must be used within a RadioGroup.');
  }
  return ctx;
};

/**
 * Props for the {@link RadioGroup} fieldset container.
 */
interface RadioGroupProps extends Omit<
  FieldsetHTMLAttributes<HTMLFieldSetElement>,
  'onChange'
> {
  /** Optional visible `<legend>` rendered as the first child of the `<fieldset>`. */
  label?: ReactNode;
  /** Shared `name` attribute applied to every nested native radio input. */
  name?: string;
  /** Controlled selected radio value. */
  value?: string;
  /** Initial selected value for uncontrolled usage. */
  defaultValue?: string;
  /** Callback invoked when the selected radio option changes. */
  onValueChange?: (value: string) => void;
  /** Layout direction of the options. @default 'vertical' */
  orientation?: 'vertical' | 'horizontal';
  /** Radio button size preset. @default 'md' */
  size?: RadioSize;
  /** Presentation style for child items. @default 'default' */
  variant?: RadioVariant;
  /** Marks all radios invalid with danger styling. @default false */
  invalid?: boolean;
  /** Requires selecting one option on native form submit. @default false */
  required?: boolean;
}

/**
 * Props for an individual {@link RadioGroupItem}.
 */
interface RadioGroupItemProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'value'
> {
  /** Unique option value contributed to the group. */
  value: string;
  /** Visible option label positioned immediately after the radio input. */
  label?: ReactNode;
  /** Optional secondary description linked via `aria-describedby`. */
  description?: ReactNode;
  /** Extra classes applied to the item container. */
  wrapperClassName?: string;
}

/**
 * Semantic `<fieldset>`-backed radio group with native arrow-key navigation,
 * form submission support, and optional card-style selectable rows.
 *
 * @example
 * ```tsx
 * import { RadioGroup, RadioGroupItem } from 'win-ui/radio-group';
 *
 * <RadioGroup label="Billing cycle" defaultValue="monthly" onValueChange={setCycle}>
 *   <RadioGroupItem value="monthly" label="Monthly" />
 *   <RadioGroupItem value="annual" label="Annual" description="Save 20%" />
 * </RadioGroup>
 * ```
 */
const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(
  (
    {
      className,
      children,
      label,
      name,
      value,
      defaultValue,
      onValueChange,
      orientation = 'vertical',
      size = 'md',
      variant = 'default',
      disabled = false,
      invalid = false,
      required = false,
      ...rest
    },
    ref
  ) => {
    const autoName = useStableId('win-radio-group');
    const groupName = name ?? autoName;
    const [internalValue, setInternalValue] = useState<string | undefined>(
      defaultValue
    );
    const isControlled = value !== undefined;
    const currentValue = isControlled ? value : internalValue;

    const contextValue = useMemo<RadioGroupContextValue>(
      () => ({
        name: groupName,
        value: currentValue,
        onSelect: (next) => {
          if (!isControlled) setInternalValue(next);
          onValueChange?.(next);
        },
        disabled,
        invalid,
        size,
        variant,
        required,
      }),
      [
        groupName,
        currentValue,
        isControlled,
        onValueChange,
        disabled,
        invalid,
        size,
        variant,
        required,
      ]
    );

    return (
      <RadioGroupContext.Provider value={contextValue}>
        <fieldset
          ref={ref}
          disabled={disabled}
          className={cn('win-ui', 'min-w-0 border-0 p-0 m-0', className)}
          {...rest}
        >
          {label ? (
            <legend className="mb-2.5 flex items-center gap-1 text-[13px] font-medium tracking-[-0.01em] text-foreground">
              <span>{label}</span>
              {required ? (
                <span aria-hidden="true" className="text-danger font-semibold">
                  *
                </span>
              ) : null}
            </legend>
          ) : null}
          <div
            className={cn(
              'flex gap-2.5',
              orientation === 'horizontal' ? 'flex-row flex-wrap' : 'flex-col'
            )}
          >
            {children}
          </div>
        </fieldset>
      </RadioGroupContext.Provider>
    );
  }
);

RadioGroup.displayName = 'RadioGroup';

/**
 * Individual native `<input type="radio">` option rendered inside a {@link RadioGroup}.
 */
const RadioGroupItem = forwardRef<HTMLInputElement, RadioGroupItemProps>(
  (
    {
      className,
      wrapperClassName,
      id,
      value,
      label,
      description,
      disabled,
      onChange,
      'aria-describedby': ariaDescribedByProp,
      'aria-invalid': ariaInvalidProp,
      ...rest
    },
    ref
  ) => {
    const group = useRadioGroup();
    const autoId = useStableId('win-radio');
    const inputId = id ?? autoId;
    const descId = description ? `${inputId}-desc` : undefined;
    const isChecked = group.value === value;
    const isDisabled = Boolean(group.disabled || disabled);
    const describedBy =
      [ariaDescribedByProp, descId].filter(Boolean).join(' ') || undefined;
    const resolvedAriaInvalid = group.invalid ? true : ariaInvalidProp;

    const inputEl = (
      <input
        ref={ref}
        id={inputId}
        type="radio"
        name={group.name}
        value={value}
        checked={group.value !== undefined ? isChecked : undefined}
        required={group.required}
        disabled={isDisabled}
        aria-invalid={resolvedAriaInvalid}
        aria-describedby={describedBy}
        onChange={(event) => {
          onChange?.(event);
          if (event.target.checked) {
            group.onSelect(value);
          }
        }}
        className={cn('win-ui-radio', label ? 'mt-[0.15rem]' : '', className)}
        data-size={group.size}
        {...rest}
      />
    );

    if (group.variant === 'card') {
      return (
        <label
          htmlFor={inputId}
          className={cn(
            'flex min-w-0 items-start gap-3 rounded-win-md border p-3.5 text-left transition-[border-color,background-color,box-shadow] duration-150 select-none',
            isChecked
              ? 'border-primary/60 bg-primary-soft/60 shadow-win-xs'
              : 'border-border bg-card hover:border-muted-foreground/40 hover:bg-muted/35',
            isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
            group.invalid && !isChecked && 'border-danger/60',
            wrapperClassName
          )}
        >
          {inputEl}
          <span className="min-w-0 flex-1 leading-snug">
            {label ? (
              <span
                className={cn(
                  'block font-semibold tracking-[-0.01em] text-foreground',
                  group.size === 'sm'
                    ? 'text-xs'
                    : group.size === 'lg'
                      ? 'text-sm'
                      : 'text-[13px]'
                )}
              >
                {label}
              </span>
            ) : null}
            {description ? (
              <span
                id={descId}
                className="text-muted-foreground mt-0.5 block text-xs leading-relaxed"
              >
                {description}
              </span>
            ) : null}
          </span>
        </label>
      );
    }

    return (
      <div
        className={cn(
          'inline-flex items-start gap-2.5 text-left',
          isDisabled && 'opacity-50',
          wrapperClassName
        )}
      >
        {inputEl}
        {(label || description) && (
          <div className="min-w-0 leading-snug">
            {label ? (
              <label
                htmlFor={inputId}
                className={cn(
                  'block font-medium tracking-[-0.01em] text-foreground select-none',
                  group.size === 'sm'
                    ? 'text-xs'
                    : group.size === 'lg'
                      ? 'text-sm'
                      : 'text-[13px]',
                  isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                )}
              >
                {label}
              </label>
            ) : null}
            {description ? (
              <p
                id={descId}
                className="text-muted-foreground mt-0.5 text-xs leading-relaxed"
              >
                {description}
              </p>
            ) : null}
          </div>
        )}
      </div>
    );
  }
);

RadioGroupItem.displayName = 'RadioGroupItem';

const RadioGroupComponent = Object.assign(RadioGroup, {
  Item: RadioGroupItem,
});

export { RadioGroupComponent as RadioGroup, RadioGroupItem };
export type { RadioGroupProps, RadioGroupItemProps, RadioSize, RadioVariant };
