import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/helpers/classnames';

const badgeVariants = cva(
  'pointer-events-none absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs leading-none font-medium tabular-nums',
  {
    variants: {
      color: {
        primary: 'bg-primary-500 text-contrast-primary',
        red: 'bg-red-600 text-contrast-red',
        green: 'bg-green-600 text-contrast-green',
        blue: 'bg-blue-600 text-contrast-blue',
        yellow: 'bg-yellow-500 text-contrast-yellow',
      },
    },
    defaultVariants: { color: 'primary' },
  },
);

export interface BadgeProps extends VariantProps<typeof badgeVariants> {
  /** The count in the corner bubble. Hidden when zero unless `showZero`. */
  content: number;
  showZero?: boolean;
  /** Counts above this show as `{max}+`. */
  max?: number;
  /**
   * What the count means, for screen readers, for example "3 unread
   * messages". Without it the bare number is read after the children.
   */
  label?: string;
  /** Extra classes for the bubble. */
  badgeClassName?: string;
  className?: string;
  children: React.ReactNode;
}

const Badge: React.FC<BadgeProps> = ({
  content,
  showZero = false,
  max = 99,
  label,
  color,
  badgeClassName,
  className,
  children,
}) => {
  const visible = content > 0 || showZero;
  const text = content > max ? `${max}+` : String(content);

  return (
    <span className={cn('relative inline-flex', className)}>
      {children}
      {visible && (
        <>
          <span
            aria-hidden={label ? true : undefined}
            className={cn(badgeVariants({ color }), badgeClassName)}
          >
            {text}
          </span>
          {label && <span className="sr-only">{label}</span>}
        </>
      )}
    </span>
  );
};

export default Badge;
