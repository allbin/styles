import * as React from 'react';
import { useIntl } from 'react-intl';
import { cn } from '@/helpers/classnames';
import { useAnimations } from '@/stores/animations';

export interface LinearProgressProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  'children'
> {
  /** 0-100. Leave undefined for an indeterminate bar. */
  value?: number;
}

/**
 * A thin progress bar. Named "Loading" for screen readers unless an
 * `aria-label` or `aria-labelledby` says what is progressing.
 */
const LinearProgress: React.FC<LinearProgressProps> = ({
  value,
  className,
  ...props
}) => {
  const { formatMessage } = useIntl();
  const barRef = React.useRef<HTMLDivElement>(null);
  // The slide runs through the Web Animations API, which the .no-animations
  // CSS can't reach, so it follows the animation setting directly.
  const animate = useAnimations((state) => state.enabled);
  const indeterminate = value === undefined;
  const clamped = indeterminate ? undefined : Math.min(100, Math.max(0, value));

  // Slides the bar across the track. The Web Animations API keeps the
  // keyframes inside the component instead of in the global stylesheet.
  React.useEffect(() => {
    const bar = barRef.current;
    if (
      !indeterminate ||
      !animate ||
      !bar ||
      typeof bar.animate !== 'function'
    ) {
      return;
    }
    const animation = bar.animate(
      [{ transform: 'translateX(-100%)' }, { transform: 'translateX(300%)' }],
      { duration: 1500, easing: 'ease-in-out', iterations: Infinity },
    );
    return () => animation.cancel();
  }, [indeterminate, animate]);

  const named = props['aria-label'] || props['aria-labelledby'];

  return (
    <div
      role="progressbar"
      aria-label={
        named
          ? undefined
          : formatMessage({
              id: 'linear_progress.loading',
              defaultMessage: 'Loading',
            })
      }
      aria-valuenow={clamped}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : 100}
      className={cn(
        'h-1 w-full overflow-hidden rounded-full bg-primary-200',
        className,
      )}
      {...props}
    >
      <div
        ref={barRef}
        className={cn(
          'h-full rounded-full bg-primary-500',
          indeterminate
            ? // Without the slide, a full bar still reads as "in progress".
              animate
              ? 'w-1/3'
              : 'w-full'
            : 'transition-[width] duration-300',
        )}
        style={indeterminate ? undefined : { width: `${clamped}%` }}
      />
    </div>
  );
};

export default LinearProgress;
