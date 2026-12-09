import * as React from 'react';
import { Tooltip } from 'react-tooltip';
import { cn } from '@/helpers/classnames';
import { toDomId } from '@/helpers/domId';

export interface ChipProps {
  name: string;
  /** Makes the chip a button. */
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  /** Shown in a tooltip on hover and focus. Newlines start new rows. */
  description?: string;
  filled?: boolean;
  /**
   * Content after the name, such as an icon. Rendered inside the chip, so it
   * must not be interactive itself when the chip has `onClick`.
   */
  endAdornment?: React.ReactNode;
  /** Base for the tooltip and description ids; generated when omitted. */
  id?: string;
  disabled?: boolean;
  className?: string;
}

const Chip: React.FC<ChipProps> = ({
  name,
  filled = true,
  onClick,
  description,
  endAdornment,
  id,
  disabled = false,
  className,
}) => {
  const generatedId = React.useId();
  const baseId = id ?? toDomId('chip', generatedId);
  const tooltipId = `${baseId}-tooltip`;
  const descriptionId = `${baseId}-description`;
  const interactive = !!onClick;

  const classNames = cn(
    'inline-flex h-8 w-max items-center gap-1 rounded-full border border-primary-500 px-3 text-sm font-semibold tracking-wide',
    filled
      ? 'bg-primary-500 text-contrast-primary'
      : 'bg-background-50 text-text-900',
    interactive && [
      'cursor-pointer transition-colors active:opacity-80',
      'focus-visible:shadow-[0_0_0_3px_inset_white] focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:outline-hidden focus-visible:ring-inset',
      'disabled:pointer-events-none disabled:opacity-50',
      filled
        ? 'hover:border-primary-400 hover:bg-primary-400'
        : 'hover:bg-background-300',
    ],
    !interactive && 'cursor-default',
    '[&_svg]:size-4 [&_svg]:shrink-0',
    className,
  );

  const tooltipProps = description
    ? {
        'data-tooltip-id': tooltipId,
        'data-tooltip-content': description,
        // The tooltip only exists while it shows; the description keeps the
        // text available to screen readers.
        'aria-describedby': descriptionId,
      }
    : {};

  const chip = interactive ? (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={classNames}
      {...tooltipProps}
    >
      {name}
      {endAdornment}
    </button>
  ) : (
    <span
      // A plain span is not focusable, so it takes focus only to reveal the
      // tooltip to keyboard users.
      tabIndex={description ? 0 : undefined}
      className={cn(
        classNames,
        description &&
          'focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:outline-hidden',
      )}
      {...tooltipProps}
    >
      {name}
      {endAdornment}
    </span>
  );

  if (!description) {
    return chip;
  }

  return (
    <>
      {chip}
      <span id={descriptionId} className="sr-only">
        {description}
      </span>
      <Tooltip
        id={tooltipId}
        delayShow={300}
        delayHide={1}
        opacity={1}
        positionStrategy="fixed"
        className="z-60 max-w-xs whitespace-pre-line"
      />
    </>
  );
};

export default Chip;
