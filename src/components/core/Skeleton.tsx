import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/helpers/classnames';

const skeletonVariants = cva(
  'animate-pulse bg-background-300 motion-reduce:animate-none',
  {
    variants: {
      variant: {
        // Sits on the line it replaces and takes the surrounding font size.
        text: 'inline-block h-[1em] w-full rounded-sm align-middle',
        circle: 'block aspect-square size-10 rounded-full',
        block: 'block h-24 w-full rounded-sm',
      },
    },
    defaultVariants: { variant: 'text' },
  },
);

export interface SkeletonProps
  extends
    React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof skeletonVariants> {}

/**
 * A placeholder shape for content that is loading. Hidden from screen
 * readers: mark the region that is loading with `aria-busy` instead.
 * Size `circle` and `block` with classes, for example `size-6` or `h-40`.
 */
const Skeleton: React.FC<SkeletonProps> = ({
  variant,
  className,
  ...props
}) => (
  // A span, so a text skeleton can sit inside a paragraph or heading.
  <span
    aria-hidden="true"
    className={cn(skeletonVariants({ variant }), className)}
    {...props}
  />
);

export default Skeleton;
