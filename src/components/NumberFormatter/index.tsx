import React, { forwardRef, useMemo } from 'react';
import { cn } from '@/utils';

/**
 * `Intl.NumberFormat` style option supported by {@link NumberFormatter}.
 */
type NumberFormatterStyle = 'decimal' | 'currency' | 'percent' | 'unit';

/**
 * Props for the {@link NumberFormatter} component.
 */
interface NumberFormatterProps extends Omit<
  React.HTMLAttributes<HTMLSpanElement>,
  'style' | 'prefix'
> {
  /** Numeric value to format (or numeric string). */
  value: number | string;
  /** Optional prefix rendered before the formatted number. */
  prefix?: React.ReactNode;
  /** Optional suffix rendered after the formatted number. */
  suffix?: React.ReactNode;
  /**
   * Controls grouping separator. Pass `true` for locale default, `false` to disable,
   * or a custom string (e.g. `' '`) to replace the group separator.
   * @default true
   */
  thousandSeparator?: boolean | string;
  /** Maximum number of decimal digits to display. */
  decimalScale?: number;
  /** Pads trailing zeros up to `decimalScale`. */
  fixedDecimalScale?: boolean;
  /**
   * `Intl.NumberFormat` formatting style.
   * @default 'decimal'
   */
  style?: NumberFormatterStyle;
  /** ISO 4217 currency code used when `style="currency"` (e.g. `'USD'`, `'EUR'`). */
  currency?: string;
  /** Unit identifier used when `style="unit"` (e.g. `'kilometer'`). */
  unit?: string;
  /** BCP 47 locale tag passed to `Intl.NumberFormat` (e.g. `'en-US'`, `'de-DE'`). */
  locale?: string;
  /** `Intl.NumberFormat` notation (e.g. `'standard'`, `'compact'`). */
  notation?: Intl.NumberFormatOptions['notation'];
  /** Optional inline CSS style object for the outer `<span>`. */
  containerStyle?: React.CSSProperties;
}

/**
 * Formats numbers, currencies, percentages, and units using `Intl.NumberFormat`
 * with tabular numerals and optional prefix/suffix slots.
 *
 * @example
 * ```tsx
 * <NumberFormatter value={12499.5} style="currency" currency="USD" locale="en-US" />
 * ```
 */
const NumberFormatter = forwardRef<HTMLSpanElement, NumberFormatterProps>(
  (
    {
      value,
      prefix,
      suffix,
      thousandSeparator = true,
      decimalScale,
      fixedDecimalScale = false,
      style = 'decimal',
      currency,
      unit,
      locale,
      notation,
      containerStyle,
      className,
      ...rest
    },
    ref
  ) => {
    const formatted = useMemo(() => {
      const numericValue =
        typeof value === 'string' ? Number(value.trim()) : value;
      if (typeof value === 'string' && value.trim() === '') return '';
      if (!Number.isFinite(numericValue)) return String(value);

      const useGrouping = thousandSeparator !== false;
      const options: Intl.NumberFormatOptions = {
        style,
        useGrouping,
        ...(style === 'currency' && currency ? { currency } : {}),
        ...(style === 'unit' && unit ? { unit } : {}),
        ...(notation ? { notation } : {}),
        ...(decimalScale !== undefined
          ? {
              maximumFractionDigits: Math.max(0, decimalScale),
              ...(fixedDecimalScale
                ? { minimumFractionDigits: Math.max(0, decimalScale) }
                : style === 'currency'
                  ? undefined
                  : { minimumFractionDigits: 0 }),
            }
          : {}),
      };

      try {
        const formatter = new Intl.NumberFormat(locale, options);
        if (typeof thousandSeparator === 'string') {
          return formatter
            .formatToParts(numericValue)
            .map((part) =>
              part.type === 'group' ? thousandSeparator : part.value
            )
            .join('');
        }
        return formatter.format(numericValue);
      } catch {
        return String(numericValue);
      }
    }, [
      value,
      thousandSeparator,
      decimalScale,
      fixedDecimalScale,
      style,
      currency,
      unit,
      locale,
      notation,
    ]);

    return (
      <span
        ref={ref}
        className={cn('win-ui', 'tabular-nums', className)}
        style={containerStyle}
        {...rest}
      >
        {prefix}
        {formatted}
        {suffix}
      </span>
    );
  }
);

NumberFormatter.displayName = 'NumberFormatter';

export { NumberFormatter };
export type { NumberFormatterProps, NumberFormatterStyle };
