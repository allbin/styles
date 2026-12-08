import React from 'react';
import * as CheckboxPrimitives from '@radix-ui/react-checkbox';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/helpers/classnames';
import { Tooltip } from 'react-tooltip';
import { IconCheck } from '@/icons';

const checkBoxVariants = cva([
  'relative',
  'inline-flex',
  'size-5',
  'shrink-0',
  'appearance-none',
  'items-center',
  'justify-center',
  'rounded',
  'shadow-sm',
  'outline-none',
  'transition',
  'duration-100',
  'enabled:cursor-pointer',
  'hover:bg-primary-300',
  'bg-background-50',
  'border',
  'border-2',
  'border-primary-500',
  'enabled:data-[state=checked]:border-transparent',
  'enabled:data-[state=checked]:bg-primary-500',
  'enabled:hover:data-[state=checked]:opacity-80',
  'data-[disabled]:border-background-400',
  'data-[disabled]:text-text-950',
  'data-[disabled]:bg-background-400',
  'data-[disabled]:data-[state=checked]:!bg-background-500',
  'data-[disabled]:data-[state=checked]:border-background-500',
  'focus-visible:ring-primary-500',
  'focus-visible:ring-2',
  'focus-visible:ring-offset-2',
]);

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
  checked?: boolean;
  disabled?: boolean;
  toolTip?: string;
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
    const handleKeyDown = React.useCallback(
      (event: React.KeyboardEvent<HTMLButtonElement>) => {
        // Radix toggles on Space only; Enter is accepted too. Clicking lets
        // Radix toggle its own state, so controlled and uncontrolled boxes both
        // report the new value through onCheckedChange, just as a mouse click.
        if ((event.code === 'Space' || event.code === 'Enter') && !disabled) {
          event.preventDefault();
          event.currentTarget.click();
        }
      },
      [disabled],
    );

    return (
      <div
        ref={ref}
        className={cn('flex items-start gap-2')}
        data-tooltip-id={id}
        data-tooltip-content={toolTip}
        data-state={triggerState}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onPointerDown={onPointerDown}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        {id ? <Tooltip id={id} delayShow={300} delayHide={1} /> : null}
        <CheckboxPrimitives.Root
          id={id}
          {...props}
          checked={checked}
          disabled={disabled}
          onKeyDown={handleKeyDown}
          className={cn(checkBoxVariants({}), className)}
        >
          <CheckboxPrimitives.Indicator className="flex size-full items-center justify-center text-contrast-primary">
            <IconCheck className="size-4" />
          </CheckboxPrimitives.Indicator>
        </CheckboxPrimitives.Root>
        {label && (
          <div className={cn('flex flex-col gap-1', labelClassName)}>
            <label
              className={cn(
                !disabled
                  ? 'hover:cursor-pointer hover:text-text-900'
                  : 'cursor-default text-text-400',
                'text-sm font-medium text-text-800',
              )}
              htmlFor={id}
            >
              {label}
            </label>
            {description && (
              <span className="text-sm text-text-700">{description}</span>
            )}
          </div>
        )}
      </div>
    );
  },
);

CheckBox.displayName = 'CheckBox';
export default CheckBox;
