import { cva } from "class-variance-authority";
export { Input, type InputProps } from "../Form/Form";
export const inputVariants = cva(
  "win-input-surface w-full rounded-win-sm px-3 text-win-text placeholder:text-win-text-tertiary disabled:cursor-not-allowed disabled:opacity-45",
  {
    variants: {
      variant: {
        default: "",
        outline: "bg-transparent border-win-stroke-strong",
        filled: "bg-win-layer-alt",
        ghost: "border-transparent bg-transparent shadow-none",
      },
      size: {
        xs: "h-7 text-xs",
        sm: "h-8 text-[13px]",
        md: "h-9 text-sm",
        lg: "h-10 text-sm",
        xl: "h-11 text-base",
      },
      inputSize: {
        xs: "h-7 text-xs",
        sm: "h-8 text-[13px]",
        md: "h-9 text-sm",
        lg: "h-10 text-sm",
        xl: "h-11 text-base",
      },
      invalid: {
        true: "border-b-win-danger focus:border-b-win-danger",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
      invalid: false,
    },
  }
);
