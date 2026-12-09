import { cn } from '@/helpers/classnames';
import React from 'react';
import { Tooltip } from 'react-tooltip';
import Button from '@/components/core/Button';
import { Spinner } from '@/components/core/Spinner';

export interface ToggleButtonOption {
  value: string;
  /** Visible text. Icon-only options are named by their tooltip. */
  label?: string;
  /** Classes for the option's label, e.g. to truncate or hide it on small
   * screens. */
  labelClassName?: string;
  tooltip?: string;
  icon?: React.ReactNode;
}

interface ToggleButtonGroupProps {
  /** Tooltip id; not used as the group's accessible name. */
  id: string;
  options: ToggleButtonOption[];
  value: string | undefined;
  onChange: (value: string) => void;
  disabled?: boolean;
  /** Value of the option whose change is pending: that option shows a spinner
   * in place of its icon, and every option is disabled until it is cleared. */
  loadingValue?: string;
  className?: string;
  /** Accessible name of the group. */
  'aria-label'?: string;
  /** Id of a visible element naming the group; wins over aria-label. */
  'aria-labelledby'?: string;
}

const ToggleButtonGroup: React.FC<ToggleButtonGroupProps> = ({
  id,
  options,
  value,
  onChange,
  disabled,
  loadingValue,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
}) => {
  const isLoading = loadingValue !== undefined;

  return (
    <div
      className="flex"
      role="group"
      aria-label={ariaLabelledBy ? undefined : ariaLabel}
      aria-labelledby={ariaLabelledBy}
    >
      <Tooltip id={id} delayShow={300} delayHide={1} />
      {options.map((option) => {
        const selected = value === option.value;
        const loading = loadingValue === option.value;
        return (
          <Button
            data-tooltip-id={id}
            data-tooltip-content={option.tooltip}
            key={option.value}
            aria-pressed={selected}
            aria-label={option.label ? undefined : option.tooltip}
            // Not Button's `loading` or native `disabled` while a change is
            // pending: a natively disabled button drops keyboard focus to
            // <body>. onClick ignores clicks instead.
            aria-disabled={isLoading || undefined}
            aria-busy={loading || undefined}
            disabled={disabled}
            className={cn(
              // Joined into one bar with a primary border; stretched to the
              // tallest option rather than Button's h-min.
              'h-auto rounded-none border-l-0 border-primary-500 bg-background-50 text-primary-600 first:rounded-l-md first:border-l last:rounded-r-md hover:bg-primary-100',
              option.label ? 'px-2 py-1' : 'p-1',
              // Button's own disabled look would swap the primary border for a
              // grey one, also while loading. Pointer events stay on so the
              // tooltip still shows on a disabled option.
              'disabled:pointer-events-auto disabled:cursor-default disabled:border-primary-500 disabled:text-primary-600 disabled:hover:bg-background-50',
              'aria-disabled:cursor-default aria-disabled:hover:bg-background-50',
              disabled &&
                'bg-background-300 opacity-50 disabled:hover:bg-background-300',
              selected &&
                'bg-primary-500 text-contrast-primary hover:bg-primary-400 disabled:text-contrast-primary disabled:hover:bg-primary-500 aria-disabled:hover:bg-primary-500',
              className,
            )}
            onClick={() => {
              if (!disabled && !isLoading) {
                onChange(option.value);
              }
            }}
          >
            <span className="flex grow items-center justify-center gap-1">
              {/* The spinner takes the pending option's icon's place. */}
              {loading ? (
                <Spinner style={{ color: 'unset' }} className="size-5" />
              ) : (
                option.icon && (
                  <span className="flex" aria-hidden="true">
                    {option.icon}
                  </span>
                )
              )}
              {option.label && (
                <span className={option.labelClassName}>{option.label}</span>
              )}
            </span>
          </Button>
        );
      })}
    </div>
  );
};

export default ToggleButtonGroup;
