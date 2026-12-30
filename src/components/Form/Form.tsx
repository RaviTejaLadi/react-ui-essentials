import React, { forwardRef } from "react";
import { Check } from "@/internal/icons";
import { buttonVariants } from "../Button/Button";
import { cn } from "../../utils/cn";

export interface FormProps extends Omit<React.FormHTMLAttributes<HTMLFormElement>, "onSubmit"> {
  onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
}

export const FormGroup: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...rest
}) => (
  <div className={cn("flex flex-col gap-1.5", className)} {...rest}>
    {children}
  </div>
);

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  required?: boolean;
  disabled?: boolean;
}

export const Label = forwardRef<HTMLLabelElement, LabelProps>(
  ({ size = "md", required = false, disabled = false, className, children, ...rest }, ref) => (
    <label
      ref={ref}
      className={cn(
        "font-win font-medium text-win-text",
        size === "xs" && "text-[11px]",
        size === "sm" && "text-xs",
        size === "md" && "text-[13.5px]",
        size === "lg" && "text-sm",
        size === "xl" && "text-base",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
      {...rest}
    >
      {children}
      {required && (
        <span className="ml-0.5 text-win-danger" aria-hidden="true">
          *
        </span>
      )}
    </label>
  )
);
Label.displayName = "Label";

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  error?: boolean | React.ReactNode;
  invalid?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  leftElement?: React.ReactNode;
  showPasswordToggle?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ size = "md", error = false, invalid = false, startIcon, endIcon, leftElement, showPasswordToggle: _spt, className, ...rest }, ref) => {
    const leading = startIcon ?? leftElement;
    const isInvalid = Boolean(error) || Boolean(invalid);
    const heightClass =
      size === "xs"
        ? "h-7 text-xs"
        : size === "sm"
        ? "h-8 text-[13px]"
        : size === "lg"
        ? "h-10 text-sm"
        : size === "xl"
        ? "h-11 text-base"
        : "h-9 text-sm";

    if (leading || endIcon) {
      return (
        <div
          className={cn(
            "win-input-surface flex items-center gap-2 rounded-win-sm px-2.5 text-win-text",
            heightClass,
            isInvalid && "border-b-win-danger focus-within:border-b-win-danger focus-within:shadow-[inset_0_-1px_0_0_var(--win-danger)]",
            className
          )}
        >
          {leading && <span className="shrink-0 text-win-text-tertiary [&>svg]:h-4 [&>svg]:w-4">{leading}</span>}
          <input
            ref={ref}
            aria-invalid={isInvalid || undefined}
            className="min-w-0 flex-1 bg-transparent text-win-text placeholder:text-win-text-tertiary focus:outline-none disabled:cursor-not-allowed disabled:text-win-text-disabled"
            {...rest}
          />
          {endIcon && <span className="shrink-0 text-win-text-tertiary [&>svg]:h-4 [&>svg]:w-4">{endIcon}</span>}
        </div>
      );
    }

    return (
      <input
        ref={ref}
        aria-invalid={isInvalid || undefined}
        className={cn(
          "win-input-surface w-full rounded-win-sm px-3 text-win-text placeholder:text-win-text-tertiary disabled:cursor-not-allowed disabled:bg-win-control-disabled disabled:text-win-text-disabled",
          heightClass,
          isInvalid && "border-b-win-danger focus:border-b-win-danger focus:shadow-[inset_0_-1px_0_0_var(--win-danger)]",
          className
        )}
        {...rest}
      />
    );
  }
);
Input.displayName = "Input";

export interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ error = false, className, rows = 4, ...rest }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        "win-input-surface w-full resize-y rounded-win-sm px-3 py-2 text-sm text-win-text placeholder:text-win-text-tertiary disabled:cursor-not-allowed disabled:bg-win-control-disabled disabled:text-win-text-disabled",
        error && "border-b-win-danger focus:border-b-win-danger focus:shadow-[inset_0_-1px_0_0_var(--win-danger)]",
        className
      )}
      {...rest}
    />
  )
);
TextArea.displayName = "TextArea";

export interface NativeSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: boolean;
}

export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  ({ error = false, className, children, ...rest }, ref) => (
    <select
      ref={ref}
      className={cn(
        "win-input-surface h-9 w-full rounded-win-sm px-3 text-sm text-win-text disabled:cursor-not-allowed disabled:opacity-45",
        error && "border-b-win-danger",
        className
      )}
      {...rest}
    >
      {children}
    </select>
  )
);
NativeSelect.displayName = "NativeSelect";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, className, disabled, id, checked, ...rest }, ref) => (
    <label
      htmlFor={id}
      className={cn(
        "font-win inline-flex cursor-pointer select-none items-center gap-2.5 text-sm text-win-text",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      <span className="relative inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          className="peer sr-only"
          {...rest}
        />
        <span className="flex h-[18px] w-[18px] items-center justify-center rounded-win-sm border border-win-stroke-strong bg-win-control-input transition-colors peer-checked:border-win-accent peer-checked:bg-win-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-win-focus hover:bg-win-subtle-hover" />
        <Check
          className="pointer-events-none absolute h-3 w-3 stroke-[3] text-win-accent-text opacity-0 transition-opacity peer-checked:opacity-100"
          aria-hidden="true"
        />
      </span>
      {label && <span>{label}</span>}
    </label>
  )
);
Checkbox.displayName = "Checkbox";

export interface RadioProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ label, className, disabled, id, ...rest }, ref) => (
    <label
      htmlFor={id}
      className={cn(
        "font-win inline-flex cursor-pointer select-none items-center gap-2.5 text-sm text-win-text",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      <span className="relative inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center">
        <input
          ref={ref}
          id={id}
          type="radio"
          disabled={disabled}
          className="peer sr-only"
          {...rest}
        />
        <span className="h-[18px] w-[18px] rounded-full border border-win-stroke-strong bg-win-control-input transition-all peer-checked:border-[5px] peer-checked:border-win-accent peer-checked:bg-win-accent-text peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-win-focus" />
      </span>
      {label && <span>{label}</span>}
    </label>
  )
);
Radio.displayName = "Radio";

export interface SwitchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
  onLabel?: string;
  offLabel?: string;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, onLabel, offLabel, checked, className, disabled, id, ...rest }, ref) => (
    <label
      htmlFor={id}
      className={cn(
        "font-win inline-flex cursor-pointer select-none items-center gap-2.5 text-sm text-win-text",
        disabled && "cursor-not-allowed opacity-50",
        className
      )}
    >
      <span className="relative inline-flex h-5 w-10 shrink-0 items-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          className="peer sr-only"
          {...rest}
        />
        <span className="absolute inset-0 rounded-full border border-win-stroke-strong bg-win-control-input transition-colors duration-150 peer-checked:border-win-accent peer-checked:bg-win-accent peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-win-focus" />
        <span className="pointer-events-none absolute left-[3px] h-3 w-3 rounded-full bg-win-text-secondary transition-all duration-150 peer-checked:translate-x-[20px] peer-checked:bg-win-accent-text" />
      </span>
      {(label || onLabel || offLabel) && (
        <span className="text-[13.5px]">{label ?? (checked ? onLabel : offLabel)}</span>
      )}
    </label>
  )
);
Switch.displayName = "Switch";

export interface FormSubmitProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export const FormSubmit: React.FC<FormSubmitProps> = ({ className, children = "Submit", ...rest }) => (
  <button
    type="submit"
    className={cn(buttonVariants({ variant: "primary", size: "md" }), className)}
    {...rest}
  >
    {children}
  </button>
);

const FormBase = forwardRef<HTMLFormElement, FormProps>(
  ({ onSubmit, className, children, ...rest }, ref) => (
    <form
      ref={ref}
      onSubmit={(e) => {
        if (onSubmit) {
          e.preventDefault();
          onSubmit(e);
        }
      }}
      className={cn("font-win flex flex-col gap-4", className)}
      {...rest}
    >
      {children}
    </form>
  )
);
FormBase.displayName = "Form";

export const Form = Object.assign(FormBase, {
  Group: FormGroup,
  Label,
  Input,
  Textarea: TextArea,
  Select: NativeSelect,
  Checkbox,
  Radio,
  Switch,
  Submit: FormSubmit,
});

export default Form;
