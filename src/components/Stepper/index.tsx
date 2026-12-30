import React, { forwardRef, type ReactNode } from 'react';
import { Check } from "@/internal/icons";
import { cn } from '@/utils';

/**
 * Visual progression state for an individual {@link Stepper.Step}.
 */
type StepStatus = 'upcoming' | 'current' | 'complete';

/**
 * Props for the {@link Stepper} container component.
 */
interface StepperProps extends React.HTMLAttributes<HTMLDivElement> {
  /** One or more `Stepper.Step` elements. */
  children: ReactNode;
}

/**
 * Props for {@link Stepper.Step}.
 */
interface StepperStepProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional short marker text inside the circular node (e.g. `'1'`). Shows a checkmark when `status="complete"` and `step` is omitted. */
  step?: string;
  /** Heading label for this step. */
  title: string;
  /**
   * Progression state of the step.
   * Defaults to `'current'` for the first step and `'upcoming'` for subsequent steps.
   * @default 'upcoming'
   */
  status?: StepStatus;
  /** Optional body content such as `Stepper.Description` or `Stepper.CodeBlock`. */
  children?: ReactNode;
}

interface InternalStepperStepProps extends StepperStepProps {
  isLast?: boolean;
}

/**
 * Props for {@link Stepper.Description}.
 */
interface StepperDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  /** Explanatory text for the step. */
  children: ReactNode;
}

/**
 * Props for {@link Stepper.CodeBlock}.
 */
interface StepperCodeBlockProps extends React.HTMLAttributes<HTMLPreElement> {
  /** Source code string rendered inside the scrollable `<pre><code>` block. */
  code: string;
  /** Optional uppercase language badge displayed above the code. */
  language?: string;
}

const markerStyleMap: Record<StepStatus, string> = {
  upcoming: 'border-border bg-muted/60 text-muted-foreground',
  current:
    'border-primary bg-primary-soft text-primary-soft-foreground ring-[3px] ring-primary/15',
  complete: 'border-primary bg-primary text-primary-foreground shadow-win-xs',
};

const lineStyleMap: Record<StepStatus, string> = {
  upcoming: 'bg-border/80',
  current: 'bg-primary/35',
  complete: 'bg-primary/50',
};

/**
 * Single vertical step inside {@link Stepper} with marker node, connecting rail, and responsive body column.
 */
const StepperStep = ({
  step,
  title,
  status = 'upcoming',
  children,
  className,
  isLast = false,
  ...props
}: InternalStepperStepProps) => (
  <div
    className={cn(
      'group relative grid grid-cols-[auto_minmax(0,1fr)] gap-3 pb-6 last:pb-0 sm:gap-4 sm:pb-7',
      className
    )}
    aria-current={status === 'current' ? 'step' : undefined}
    {...props}
  >
    <div className="relative flex w-7 justify-center">
      <span
        className={cn(
          'relative z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition-colors duration-150',
          markerStyleMap[status]
        )}
      >
        {status === 'complete' && !step ? (
          <Check className="size-3.5" strokeWidth={2.5} aria-hidden="true" />
        ) : (
          (step ?? '·')
        )}
      </span>
      {!isLast ? (
        <span
          className={cn(
            'absolute inset-x-0 top-8 mx-auto h-[calc(100%-0.5rem)] w-px rounded-full transition-colors duration-150',
            lineStyleMap[status]
          )}
          aria-hidden="true"
        />
      ) : null}
    </div>
    <div className="min-w-0 space-y-2 pt-0.5">
      <h3 className="break-words text-sm font-semibold tracking-[-0.015em] text-foreground">
        {title}
      </h3>
      {children ? (
        <div className="min-w-0 space-y-2.5 break-words text-[13px] leading-relaxed text-muted-foreground">
          {children}
        </div>
      ) : null}
    </div>
  </div>
);

/**
 * Paragraph description helper styled for {@link Stepper.Step} bodies.
 */
const StepperDescription = forwardRef<
  HTMLParagraphElement,
  StepperDescriptionProps
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      'break-words text-[13px] leading-relaxed text-muted-foreground',
      className
    )}
    {...props}
  />
));

/**
 * Horizontally scrollable monospace code snippet block designed for {@link Stepper.Step} instructions.
 */
const StepperCodeBlock = forwardRef<HTMLPreElement, StepperCodeBlockProps>(
  ({ code, language, className, ...props }, ref) => (
    <pre
      ref={ref}
      className={cn(
        'max-w-full overflow-x-auto rounded-win-md border border-border/80 bg-muted/55 p-3 font-mono text-[11px] text-foreground [-webkit-overflow-scrolling:touch] sm:p-3.5 sm:text-xs',
        className
      )}
      {...props}
    >
      {language ? (
        <span className="mb-2 inline-flex rounded bg-card px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground shadow-win-xs">
          {language}
        </span>
      ) : null}
      <code className="block font-mono leading-relaxed">{code}</code>
    </pre>
  )
);

type StepperComponentType = React.ForwardRefExoticComponent<
  StepperProps & React.RefAttributes<HTMLDivElement>
> & {
  Step: React.FC<StepperStepProps>;
  Description: React.ForwardRefExoticComponent<
    StepperDescriptionProps & React.RefAttributes<HTMLParagraphElement>
  >;
  CodeBlock: React.ForwardRefExoticComponent<
    StepperCodeBlockProps & React.RefAttributes<HTMLPreElement>
  >;
};

/**
 * Windows Setup Assistant-inspired vertical stepper with status indicators, descriptions, and code blocks.
 *
 * @example
 * ```tsx
 * <Stepper>
 *   <Stepper.Step title="Install package" status="complete">
 *     <Stepper.CodeBlock language="bash" code="npm install win-ui" />
 *   </Stepper.Step>
 *   <Stepper.Step step="2" title="Import styles" status="current">
 *     <Stepper.Description>Add the stylesheet to your app entry point.</Stepper.Description>
 *     <Stepper.CodeBlock language="tsx" code="import 'win-ui/styles.css';" />
 *   </Stepper.Step>
 * </Stepper>
 * ```
 */
const Stepper = forwardRef<HTMLDivElement, StepperProps>(
  ({ children, className, ...props }, ref) => {
    const steps = React.Children.toArray(children);

    return (
      <div
        ref={ref}
        className={cn(
          'win-ui',
          'w-full min-w-0 max-w-full rounded-xl border border-border/85 bg-card p-4 shadow-win-sm sm:p-5',
          className
        )}
        {...props}
      >
        {steps.map((child, index) => {
          if (!React.isValidElement<StepperStepProps>(child)) return child;
          const status =
            child.props.status ?? (index === 0 ? 'current' : 'upcoming');
          return React.cloneElement(
            child as React.ReactElement<InternalStepperStepProps>,
            {
              status,
              isLast: index === steps.length - 1,
            }
          );
        })}
      </div>
    );
  }
) as StepperComponentType;

Stepper.Step = StepperStep as React.FC<StepperStepProps>;
Stepper.Description = StepperDescription;
Stepper.CodeBlock = StepperCodeBlock;

Stepper.displayName = 'Stepper';
StepperStep.displayName = 'StepperStep';
StepperDescription.displayName = 'StepperDescription';
StepperCodeBlock.displayName = 'StepperCodeBlock';

export { Stepper, type StepStatus };
export type {
  StepperProps,
  StepperStepProps,
  StepperDescriptionProps,
  StepperCodeBlockProps,
};
