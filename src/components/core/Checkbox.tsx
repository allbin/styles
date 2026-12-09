import React from 'react';
import * as CheckboxPrimitives from '@radix-ui/react-checkbox';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/helpers/classnames';
import { Tooltip } from 'react-tooltip';
import { IconCheck, IconMinus } from '@/icons';

const checkBoxVariants = cva([
  'relative',
  'inline-flex',
  'size-5',
  'shrink-0',
  'appearance-none',
  'items-center',
  'justify-center',
  'rounded-sm',
  'shadow-xs',
  'outline-hidden',
  'transition',
  'duration-100',
  'enabled:cursor-pointer',
  'hover:bg-primary-300',
  'bg-background-50',
  'border',
  'border-2',
  'border-primary-500',
  'enabled:data-[state=checked]:border-transparent',
  'enabled:data-[state=indeterminate]:border-transparent',
  'enabled:data-[state=checked]:bg-primary-500',
  'enabled:data-[state=indeterminate]:bg-primary-500',
  'enabled:hover:data-[state=checked]:opacity-80',
  'enabled:hover:data-[state=indeterminate]:opacity-80',
  'data-disabled:border-background-400',
  'data-disabled:text-text-950',
  'data-disabled:bg-background-400',
  'data-disabled:data-[state=checked]:bg-background-500!',
  'data-disabled:data-[state=indeterminate]:bg-background-500!',
  'data-disabled:data-[state=checked]:border-background-500',
  'data-disabled:data-[state=indeterminate]:border-background-500',
  'focus-visible:ring-primary-500',
  'focus-visible:ring-2',
  'focus-visible:ring-offset-2',
]);

/** Applied on top of checkBoxVariants when the checkbox has an error. */
const checkBoxErrorClasses = [
  'border-red-600',
  'hover:bg-red-200',
  'enabled:data-[state=checked]:bg-red-600',
  'enabled:data-[state=indeterminate]:bg-red-600',
  'focus-visible:ring-red-600',
];

/** Handled by the wrapper element rather than the checkbox itself, so that the
 * label is part of the hover/focus area of `asChild` parents such as Tooltip. */
type WrapperInteractionProps = Pick<
  React.ComponentPropsWithoutRef<'div'>,
  'onPointerMove' | 'onPointerLeave' | 'onPointerDown' | 'onFocus' | 'onBlur'
>;

interface CheckboxBaseProps
  extends
    VariantProps<typeof checkBoxVariants>,
    Omit<
      React.ComponentPropsWithoutRef<typeof CheckboxPrimitives.Root>,
      keyof WrapperInteractionProps
    >,
    WrapperInteractionProps {
  id: string;
  checked?: boolean | 'indeterminate';
  disabled?: boolean;
  toolTip?: string;
  /** Shown below the checkbox (and in its tooltip), like Input's error. */
  error?: string;
  onClick?: () => void;
  /** Set by `asChild` parents such as Tooltip. Kept off the checkbox itself so
   * it cannot overwrite Radix' checked/unchecked state attribute. */
  'data-state'?: string;
}

interface CheckboxWithLabelProps extends CheckboxBaseProps {
  label: string;
  description?: string;
  labelClassName?: string;
}

interface CheckboxWithoutLabelProps extends CheckboxBaseProps {
  label?: never;
  description?: never;
  labelClassName?: never;
}

type CheckboxProps = CheckboxWithLabelProps | CheckboxWithoutLabelProps;

const CheckBox = React.forwardRef<HTMLDivElement, CheckboxProps>(
  (
    {
      className,
      checked,
      disabled,
      id,
      label,
      description,
      labelClassName,
      toolTip,
      error,
      onKeyDown,
      'aria-describedby': externalDescribedBy,
      onPointerMove,
      onPointerLeave,
      onPointerDown,
      onFocus,
      onBlur,
      'data-state': triggerState,
      ...props
    },
    ref,
  ) => {
    const tooltipId = `${id}-tooltip`;
    const errorId = `${id}-error`;
    const descriptionId = `${id}-description`;
    const describedBy =
      [
        error && errorId,
        label && description && descriptionId,
        externalDescribedBy,
      ]
        .filter(Boolean)
        .join(' ') || undefined;

    const handleKeyDown = React.useCallback(
      (event: React.KeyboardEvent<HTMLButtonElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) {
          return;
        }
        // Radix toggles on Space only; Enter is accepted too. Clicking lets
        // Radix toggle its own state, so controlled and uncontrolled boxes both
        // report the new value through onCheckedChange, just as a mouse click.
        if ((event.code === 'Space' || event.code === 'Enter') && !disabled) {
          event.preventDefault();
          event.currentTarget.click();
        }
      },
      [disabled, onKeyDown],
    );

    return (
      <div
        ref={ref}
        className={cn('flex items-start gap-2')}
        data-tooltip-id={tooltipId}
        data-tooltip-content={error ? error : toolTip}
        data-tooltip-variant={error ? 'error' : 'dark'}
        data-state={triggerState}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        {/* Its own id: sharing the checkbox's id would make label[for] and
            getElementById find the tooltip while it shows. */}
        <Tooltip id={tooltipId} delayShow={300} delayHide={1} />
        <CheckboxPrimitives.Root
          id={id}
          {...props}
          checked={checked}
          disabled={disabled}
          onKeyDown={handleKeyDown}
          aria-invalid={error ? 'true' : props['aria-invalid']}
          aria-describedby={describedBy}
          className={cn(
            checkBoxVariants({}),
            error && checkBoxErrorClasses,
            className,
          )}
        >
          {/* The Indicator carries Radix' data-state, so the icon follows the
              state even when the checkbox is uncontrolled. */}
          <CheckboxPrimitives.Indicator
            className={cn(
              'group/indicator flex size-full items-center justify-center text-contrast-primary',
              error && 'text-contrast-red',
            )}
          >
            <IconCheck
              className="size-4 group-data-[state=indeterminate]/indicator:hidden"
              aria-hidden="true"
            />
            <IconMinus
              className="hidden size-4 group-data-[state=indeterminate]/indicator:block"
              aria-hidden="true"
            />
          </CheckboxPrimitives.Indicator>
        </CheckboxPrimitives.Root>
        {(label || error) && (
          <div className={cn('flex flex-col gap-1', labelClassName)}>
            {label && (
              <label
                className={cn(
                  // Last, so the disabled colour wins over the default one.
                  'text-sm font-medium text-text-800',
                  !disabled
                    ? 'hover:cursor-pointer hover:text-text-900'
                    : 'cursor-default text-text-400',
                )}
                htmlFor={id}
              >
                {label}
              </label>
            )}
            {label && description && (
              <span id={descriptionId} className="text-sm text-text-700">
                {description}
              </span>
            )}
            {error && (
              <p
                id={errorId}
                role="alert"
                aria-live="polite"
                className="text-sm text-red-700"
              >
                {error}
              </p>
            )}
          </div>
        )}
      </div>
    );
  },
);

CheckBox.displayName = 'CheckBox';
export default CheckBox;
