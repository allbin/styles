import React from 'react';
import { defineMessages, useIntl } from 'react-intl';

import {
  IconArrowUpLeft,
  IconArrowUp,
  IconArrowUpRight,
  IconArrowRight,
  IconArrowDownRight,
  IconArrowDown,
  IconArrowDownLeft,
  IconArrowLeft,
  IconArrowsIn,
} from '@/icons';
import { cn } from '../../helpers/classnames';

export type Position =
  | 'top-left'
  | 'top'
  | 'top-right'
  | 'left'
  | 'center'
  | 'right'
  | 'bottom-left'
  | 'bottom'
  | 'bottom-right';

const allPositions: Position[] = [
  'top-left',
  'top',
  'top-right',
  'left',
  'center',
  'right',
  'bottom-left',
  'bottom',
  'bottom-right',
];

const cornerPositions: Position[] = [
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
];

const iconByPosition = {
  'top-left': IconArrowUpLeft,
  top: IconArrowUp,
  'top-right': IconArrowUpRight,
  right: IconArrowRight,
  center: IconArrowsIn,
  left: IconArrowLeft,
  'bottom-left': IconArrowDownLeft,
  bottom: IconArrowDown,
  'bottom-right': IconArrowDownRight,
};

const positionMessages = defineMessages({
  'top-left': { id: 'position_pad.top_left', defaultMessage: 'Top left' },
  top: { id: 'position_pad.top', defaultMessage: 'Top' },
  'top-right': { id: 'position_pad.top_right', defaultMessage: 'Top right' },
  left: { id: 'position_pad.left', defaultMessage: 'Left' },
  center: { id: 'position_pad.center', defaultMessage: 'Center' },
  right: { id: 'position_pad.right', defaultMessage: 'Right' },
  'bottom-left': {
    id: 'position_pad.bottom_left',
    defaultMessage: 'Bottom left',
  },
  bottom: { id: 'position_pad.bottom', defaultMessage: 'Bottom' },
  'bottom-right': {
    id: 'position_pad.bottom_right',
    defaultMessage: 'Bottom right',
  },
});

interface PositionPadProps {
  label?: string;
  selectable?: Position[];
  selected: Position | undefined;
  onSelect: (position?: Position) => void;
  disabled?: boolean;
  className?: string;
}

const PositionPad: React.FC<PositionPadProps> = ({
  label,
  selectable,
  selected,
  onSelect,
  disabled,
  className,
}) => {
  const { formatMessage } = useIntl();
  const labelId = `${React.useId()}-label`;
  const selectablePositions = selectable || allPositions;
  // With only the four corners selectable, a 2x2 pad replaces the 3x3 one and
  // its five invisible placeholders.
  const onlyCorners =
    new Set(selectablePositions).size === cornerPositions.length &&
    cornerPositions.every((position) => selectablePositions.includes(position));
  const shownPositions = onlyCorners ? cornerPositions : allPositions;

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      {label && (
        <div className="text-sm leading-6">
          <span id={labelId} className="font-medium">
            {label}
          </span>
        </div>
      )}
      <div
        role="group"
        aria-labelledby={label ? labelId : undefined}
        className="flex flex-wrap justify-center"
      >
        {shownPositions.map((position) => {
          const Icon = iconByPosition[position];
          const positionDisabled =
            disabled || !selectablePositions.includes(position);
          return (
            <div
              key={position}
              className={cn(
                'flex justify-center',
                onlyCorners ? 'basis-1/2' : 'basis-1/3',
              )}
            >
              <button
                type="button"
                onClick={() => onSelect(position)}
                disabled={positionDisabled}
                aria-label={formatMessage(positionMessages[position])}
                aria-pressed={selected === position}
                // Positions that are not selectable are invisible; keep them
                // out of the accessibility tree too (they are disabled, so
                // never focusable).
                aria-hidden={
                  !selectablePositions.includes(position) || undefined
                }
                className={cn(
                  'm-1 grow cursor-pointer rounded-sm border border-primary-600 p-2 text-primary-600 hover:bg-primary-200',
                  selected === position &&
                    'bg-primary-600 text-primary-50 hover:bg-primary-700',
                  positionDisabled &&
                    'cursor-default border border-background-300 bg-background-200 text-background-300 hover:bg-background-200',
                  !selectablePositions.includes(position) && 'opacity-0',
                )}
              >
                <Icon className={cn('m-auto size-6')} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PositionPad;
