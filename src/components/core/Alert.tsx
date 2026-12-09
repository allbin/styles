import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/helpers/classnames';
import {
  IconCheckCircle,
  IconInfoCircle,
  IconWarningTriangle,
  IconXMarkCircle,
} from '@/icons';

// The -100 background and -800 text swap ends in the dark theme, so the alert
// keeps its contrast in both.
const alertVariants = cva(
  'flex items-start gap-3 rounded-md border p-4 text-base',
  {
    variants: {
      severity: {
        error: 'border-red-600 bg-red-100 text-red-800',
        warning: 'border-yellow-600 bg-yellow-100 text-yellow-800',
        info: 'border-blue-600 bg-blue-100 text-blue-800',
        success: 'border-green-600 bg-green-100 text-green-800',
      },
    },
    defaultVariants: { severity: 'info' },
  },
);

type Severity = NonNullable<VariantProps<typeof alertVariants>['severity']>;

const icons: Record<Severity, React.ElementType> = {
  error: IconXMarkCircle,
  warning: IconWarningTriangle,
  info: IconInfoCircle,
  success: IconCheckCircle,
};

export interface AlertProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    VariantProps<typeof alertVariants> {
  title?: React.ReactNode;
  /** Omit for the severity's icon. Pass `null` to hide the icon. */
  icon?: React.ReactNode;
  /**
   * Announce the alert to screen readers when it appears: as `role="alert"`
   * (interrupting) for errors and warnings, as `role="status"` (polite) for
   * info and success. Set false for guidance that is part of the screen from
   * the start, such as a form that opens with a warning. An explicit `role`
   * overrides both.
   */
  announce?: boolean;
  /** Content at the end of the alert, such as a close or retry button. */
  action?: React.ReactNode;
}

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  (
    {
      severity,
      title,
      icon,
      announce = true,
      action,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const resolvedSeverity: Severity = severity ?? 'info';
    const Icon = icons[resolvedSeverity];
    const role = announce
      ? resolvedSeverity === 'error' || resolvedSeverity === 'warning'
        ? 'alert'
        : 'status'
      : undefined;

    return (
      <div
        ref={ref}
        role={role}
        className={cn(alertVariants({ severity: resolvedSeverity }), className)}
        {...props}
      >
        {icon !== null && (
          // Offset by half the line height less the icon, so the icon centres
          // on the first line of text.
          <span className="mt-0.5 flex shrink-0 [&_svg]:size-5">
            {icon ?? <Icon aria-hidden="true" />}
          </span>
        )}
        <div className="min-w-0 grow">
          {title && <p className="font-semibold">{title}</p>}
          {children}
        </div>
        {action && <div className="-my-1 shrink-0">{action}</div>}
      </div>
    );
  },
);

Alert.displayName = 'Alert';
export default Alert;
