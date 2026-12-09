import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/helpers/classnames';
import { Tooltip } from 'react-tooltip';
import TextareaAutosize from 'react-textarea-autosize';
import { FormattedMessage } from 'react-intl';

const inputVariants = cva(
  [
    'block',
    'w-full',
    'rounded-md',
    'border',
    'px-2',
    'py-1',
    'text-text-800',
    'disabled:bg-background-400',
    'disabled:text-text-800',
    'disabled:border-background-200',
    'bg-background-50',
    'transition-colors',
    'focus:outline-hidden',
    'focus-visible:outline-hidden',
    'focus-visible:ring-2',
    'focus-visible:ring-inset',
    'focus-visible:ring-primary-600',
    'focus-visible:shadow-[0_0_0_3px_inset_white]',
    'focus:text-text-950',
  ],
  {
    variants: {
      variant: {
        outline: [
          'border-background-400',
          'placeholder:text-text-700/50',
          'hover:bg-background-200',
        ],
        error: [
          'text-red-700',
          'border-red-600',
          'hover:bg-red-200',
          'focus-visible:bg-red-200',
        ],
      },
    },
    defaultVariants: {
      variant: 'outline',
    },
  },
);

/**
 * WebKit/Blink's UA stylesheet adds ~1px of vertical padding to the shadow-DOM
 * fields of temporal inputs, making `type="date"` and `type="datetime-local"`
 * render 2px taller (26px inner height) than the other input types (24px). Zeroing that padding—and letting
 * the spin button size itself—keeps them the same height as the rest.
 */
const dateInputResetClasses = [
  '[&::-webkit-datetime-edit]:p-0',
  '[&::-webkit-datetime-edit-fields-wrapper]:p-0',
  '[&::-webkit-datetime-edit-text]:p-0',
  '[&::-webkit-datetime-edit-year-field]:p-0',
  '[&::-webkit-datetime-edit-month-field]:p-0',
  '[&::-webkit-datetime-edit-day-field]:p-0',
  '[&::-webkit-datetime-edit-hour-field]:p-0',
  '[&::-webkit-datetime-edit-minute-field]:p-0',
  '[&::-webkit-datetime-edit-second-field]:p-0',
  '[&::-webkit-datetime-edit-millisecond-field]:p-0',
  '[&::-webkit-datetime-edit-meridiem-field]:p-0',
  '[&::-webkit-inner-spin-button]:h-auto',
].join(' ');

const temporalTypes = ['date', 'datetime-local'];
/** Types rendered as an <input>; `multiline` renders a textarea. */
const inputTypes = ['text', 'email', 'tel', 'number', ...temporalTypes];

/**
 * An adornment lets clicks through to the field, so clicking an icon focuses
 * it, but buttons and links in it (a clear button, a show-password toggle)
 * stay clickable.
 */
const adornmentClasses = [
  'pointer-events-none',
  '[&_a]:pointer-events-auto',
  '[&_button]:pointer-events-auto',
  'absolute',
  'inset-y-0',
  'flex',
  'items-center',
  'text-text-700',
  'group-focus-within:text-text-900',
  'group-hover:text-text-800',
].join(' ');

export interface BaseInputProps
  extends
    React.InputHTMLAttributes<HTMLInputElement>,
    VariantProps<typeof inputVariants> {
  error?: string;
  placeholder?: string;
  helperText?: string;
  helperTextReserveSpace?: boolean;
  toolTip?: string;
  maxLength?: number;
  disabled?: boolean;
  onChange?: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
}

type InputTypesProps =
  | {
      type?: 'text' | 'email' | 'tel';
      value?: string;
      min?: never;
      max?: never;
      resize?: never;
      rows?: never;
      maxRows?: never;
      minRows?: never;
      startAdornment?: React.ReactNode;
      endAdornment?: React.ReactNode;
      maxLength?: number;
    }
  | {
      type: 'number';
      /** A string covers a cleared or half-typed field (`''`, `'-'`, `'1.'`). */
      value?: number | string;
      min?: number;
      max?: number;
      resize?: never;
      rows?: never;
      maxRows?: never;
      minRows?: never;
      startAdornment?: React.ReactNode;
      endAdornment?: React.ReactNode;
      maxLength?: never;
    }
  | {
      type: 'multiline';
      value?: string;
      min?: never;
      max?: never;
      resize?: boolean;
      rows?: number;
      maxRows?: number;
      minRows?: number;
      startAdornment?: never;
      endAdornment?: never;
      maxLength?: number;
    }
  | {
      /** `value`, `min` and `max` are `yyyy-MM-dd` for date and
       * `yyyy-MM-ddTHH:mm` for datetime-local. */
      type: 'date' | 'datetime-local';
      value?: string;
      min?: string;
      max?: string;
      resize?: never;
      rows?: never;
      maxRows?: never;
      minRows?: never;
      startAdornment?: never;
      endAdornment?: never;
      maxLength?: never;
    };

type InputIdLabelProps =
  | { id?: string; label?: never }
  // A node rather than a string so a label can hold e.g. a link or an icon.
  | { id: string; label: React.ReactNode };

type InputProps = BaseInputProps & InputTypesProps & InputIdLabelProps;

const Input = React.forwardRef<
  HTMLInputElement | HTMLTextAreaElement,
  InputProps
>(
  (
    {
      id,
      className,
      type = 'text',
      disabled = false,
      value,
      variant,
      toolTip,
      resize = false,
      rows,
      maxRows,
      minRows,
      error,
      label,
      placeholder,
      helperText,
      helperTextReserveSpace = false,
      startAdornment,
      endAdornment,
      onChange,
      'aria-describedby': externalDescribedBy,
      ...props
    },
    ref,
  ) => {
    const errorId = id ? `${id}-error` : undefined;
    const helperTextId = id ? `${id}-helper` : undefined;
    // The tooltip gets its own id: sharing the field's id would put two
    // elements with that id in the document while it shows, and `label[for]`
    // and getElementById would then find the tooltip instead of the field.
    const tooltipId = id ? `${id}-tooltip` : undefined;
    const describedBy =
      [error && errorId, helperText && helperTextId, externalDescribedBy]
        .filter(Boolean)
        .join(' ') || undefined;

    return (
      <div
        className="group relative grow"
        data-tooltip-id={tooltipId}
        data-tooltip-content={error ? error : toolTip}
        data-tooltip-variant={error ? 'error' : 'dark'}
      >
        {tooltipId ? (
          <Tooltip id={tooltipId} delayShow={300} delayHide={1} opacity={1} />
        ) : null}
        {label && (
          <label
            htmlFor={id}
            className="absolute bottom-full left-0 block text-base leading-6 font-medium text-text-900"
          >
            {label}
            {props.required && (
              <>
                <span className="ml-1" aria-hidden="true">
                  *
                </span>
                <span className="sr-only">
                  {' '}
                  <FormattedMessage
                    id="input.required_field_hint"
                    defaultMessage="(required field)"
                  />
                </span>
              </>
            )}
          </label>
        )}
        <div className="relative grow rounded-md">
          {startAdornment && (
            <div className={cn(adornmentClasses, 'left-0 pl-3')}>
              {startAdornment}
            </div>
          )}
          {inputTypes.includes(type) && (
            <input
              id={id}
              className={cn(
                inputVariants({
                  variant: error ? 'error' : variant,
                }),
                className,
                startAdornment && 'pl-10',
                endAdornment && 'pr-10',
                temporalTypes.includes(type) && dateInputResetClasses,
              )}
              type={type}
              disabled={disabled}
              value={value}
              ref={ref as React.Ref<HTMLInputElement>}
              placeholder={placeholder}
              onChange={onChange}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={describedBy}
              aria-required={props.required ? 'true' : undefined}
              {...props}
            />
          )}
          {['multiline'].includes(type) && (
            <TextareaAutosize
              id={id}
              className={cn(
                inputVariants({
                  variant: error ? 'error' : variant,
                }),
                className,
                resize ? 'resize-y' : 'resize-none',
              )}
              placeholder={placeholder}
              disabled={disabled}
              value={value}
              ref={ref as React.Ref<HTMLTextAreaElement>}
              maxRows={rows ? rows : maxRows ? maxRows : undefined}
              minRows={rows ? rows : minRows ? minRows : undefined}
              onChange={onChange}
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={describedBy}
              aria-required={
                (props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)
                  .required
                  ? 'true'
                  : undefined
              }
              {...(props as Omit<
                React.TextareaHTMLAttributes<HTMLTextAreaElement>,
                'style'
              >)}
            />
          )}
          {endAdornment && (
            <div className={cn(adornmentClasses, 'right-0 pr-3')}>
              {endAdornment}
            </div>
          )}
        </div>
        {error && (
          <p
            id={errorId}
            role="alert"
            aria-live="polite"
            className={cn(
              'ml-[7px] block text-base leading-4 text-red-700',
              !helperTextReserveSpace && 'absolute top-full',
            )}
          >
            {error}
          </p>
        )}
        {helperText && !error && (
          <p
            id={helperTextId}
            className={cn(
              'mt-[2px] ml-[7px] block text-base leading-4 text-text-700',
              !helperTextReserveSpace && 'absolute top-full',
            )}
          >
            {helperText}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = 'Input';
export default Input;
