import React from 'react';
import { Root, Track, Range, Thumb } from '@radix-ui/react-slider';
import { useIntl } from 'react-intl';
import { cn } from '../../helpers/classnames';
import { Tooltip } from 'react-tooltip';
import Input from '@/components/core/Input';

interface SliderProps {
  id: string;
  value: number[];
  min?: number;
  max?: number;
  onChange: (value: number[]) => void;
  step?: number;
  label?: string;
  /** Accessible name for a slider without a visible label. */
  'aria-label'?: string;
  tooltip?: string;
  disabled?: boolean;
  disabledTooltip?: string;
  minStepsBetweenThumbs?: number;
  className?: string;
  /** Show a number field per thumb, next to the slider, to read and type the
   * value. A typed value is applied once it is a valid value for its thumb,
   * and snapped and clamped into range on blur or Enter. */
  showValue?: boolean;
}

/** Number of decimals in `n`, to round away floating-point noise. */
const decimals = (n: number): number => {
  // Small steps print in exponent form, e.g. 1e-7 or 1.5e-7.
  const [mantissa, exponent = '0'] = String(n).split('e-');
  const fraction = mantissa.split('.')[1] ?? '';
  return fraction.length + Number(exponent);
};

const Slider: React.FC<SliderProps> = ({
  id,
  value,
  min = 0,
  max = 1,
  onChange,
  step = 0.001,
  label,
  'aria-label': ariaLabel,
  tooltip,
  disabled,
  disabledTooltip,
  minStepsBetweenThumbs,
  className,
  showValue = false,
}) => {
  const { formatMessage } = useIntl();
  // What the user has typed into each value field, until it is committed.
  const [drafts, setDrafts] = React.useState<Record<number, string>>({});
  // The tooltip gets its own id so it never duplicates the slider's.
  const tooltipId = `${id}-tooltip`;
  const labelId = `${id}-label`;
  const name = label ?? ariaLabel;

  /** Tells the thumbs of a range apart; a single thumb is just the slider. */
  const thumbName = (index: number): string | undefined => {
    if (value.length === 2) {
      return index === 0
        ? formatMessage({ id: 'slider.minimum', defaultMessage: 'Minimum' })
        : formatMessage({ id: 'slider.maximum', defaultMessage: 'Maximum' });
    }
    if (value.length > 2) {
      return formatMessage(
        {
          id: 'slider.value_of_total',
          defaultMessage: 'Value {index} of {total}',
        },
        { index: index + 1, total: value.length },
      );
    }
    return undefined;
  };

  const precision = Math.max(decimals(step), decimals(min));
  const round = (n: number) => Number(n.toFixed(precision));
  const snap = (n: number) => round(Math.round((n - min) / step) * step + min);

  /** The range thumb `index` may take: inside min/max and, for a range,
   * between its neighbours with minStepsBetweenThumbs between them. */
  const boundsOf = (index: number): [number, number] => {
    const gap = (minStepsBetweenThumbs ?? 0) * step;
    const lower = index > 0 ? round(value[index - 1] + gap) : min;
    const upper =
      index < value.length - 1 ? round(value[index + 1] - gap) : max;
    return [Math.max(min, lower), Math.min(max, upper)];
  };

  const setDraft = (index: number, draft: string | undefined) =>
    setDrafts((drafts) => {
      const next = { ...drafts };
      if (draft === undefined) {
        delete next[index];
      } else {
        next[index] = draft;
      }
      return next;
    });

  const update = (index: number, next: number) => {
    if (next !== value[index]) {
      onChange(value.map((v, i) => (i === index ? next : v)));
    }
  };

  /** While typing: apply the value only when it is already valid for the
   * thumb, so a half-typed number ('', '-', '1.') or one on its way to a valid
   * value ('1' on the way to '15') is left alone. */
  const onType = (index: number, text: string) => {
    setDraft(index, text);
    const typed = parseFloat(text);
    const [lower, upper] = boundsOf(index);
    if (
      Number.isFinite(typed) &&
      typed >= lower &&
      typed <= upper &&
      Math.abs(snap(typed) - typed) < 1e-9
    ) {
      update(index, typed);
    }
  };

  /** On blur or Enter: snap to the step and clamp into the thumb's range, or
   * fall back to the current value if the field holds no number. */
  const commit = (index: number) => {
    const draft = drafts[index];
    setDraft(index, undefined);
    if (draft === undefined) {
      return;
    }
    const typed = parseFloat(draft);
    if (!Number.isFinite(typed)) {
      return;
    }
    const [lower, upper] = boundsOf(index);
    update(index, Math.min(upper, Math.max(lower, snap(typed))));
  };

  const root = (
    <Root
      data-tooltip-id={tooltipId}
      data-tooltip-content={disabled ? disabledTooltip : undefined}
      id={id}
      value={value}
      min={min}
      max={max}
      step={step}
      onValueChange={(value) => onChange(value)}
      className={cn(
        'group relative flex w-full cursor-pointer touch-none items-center py-1 select-none',
        disabled && 'cursor-default',
      )}
      disabled={disabled}
      minStepsBetweenThumbs={minStepsBetweenThumbs}
    >
      <Track
        className={cn(
          'relative h-2 w-full grow overflow-hidden rounded-full bg-primary-300 group-hover:bg-primary-400',
          disabled && 'bg-background-300!',
        )}
      >
        <Range
          className={cn(
            'absolute h-full bg-primary-600 group-hover:bg-primary-700',
            disabled && 'bg-background-500!',
          )}
        />
      </Track>
      {value.map((_, i) => {
        const thumb = thumbName(i);
        return (
          <Thumb
            key={i}
            // A single thumb is named by the visible label; a range thumb by
            // the label plus which end it is.
            aria-labelledby={label && !thumb ? labelId : undefined}
            aria-label={
              label && !thumb
                ? undefined
                : [name, thumb].filter(Boolean).join(', ') || undefined
            }
            className={cn(
              'block size-5 rounded-full border-2 border-primary-500 bg-primary-100 transition-colors group-hover:size-6 group-active:bg-primary-600 focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-offset-2 focus-visible:ring-offset-background-50 focus-visible:outline-hidden',
              disabled &&
                'border-background-500 bg-background-400 group-hover:size-5 group-active:bg-background-400 focus:ring-0',
            )}
          />
        );
      })}
    </Root>
  );

  return (
    <div className={cn(className)}>
      <Tooltip noArrow place="top" id={tooltipId} delayShow={500} />
      {label && (
        // Not a <label for>: the slider is a set of role="slider" thumbs, not a
        // labelable element, so the thumbs reference this by id instead.
        <span
          id={labelId}
          data-tooltip-id={tooltipId}
          data-tooltip-content={tooltip}
          className="mb-1 ml-[7px] block text-sm leading-6 font-medium text-primary-900"
        >
          {label}
        </span>
      )}
      {showValue ? (
        <div className="flex items-center gap-3">
          <div className="flex-1">{root}</div>
          <div className="flex items-center gap-1">
            {value.map((v, i) => {
              const [lower, upper] = boundsOf(i);
              return (
                <React.Fragment key={i}>
                  {i > 0 && (
                    <span className="text-text-700" aria-hidden="true">
                      –
                    </span>
                  )}
                  <div className="w-20">
                    <Input
                      type="number"
                      // Each field is named like its thumb, e.g. "Price,
                      // Minimum"; its role tells it apart from the slider.
                      aria-label={
                        [name, thumbName(i)].filter(Boolean).join(', ') ||
                        undefined
                      }
                      value={drafts[i] ?? v}
                      min={lower}
                      max={upper}
                      step={step}
                      disabled={disabled}
                      onChange={(e) => onType(i, e.target.value)}
                      onBlur={() => commit(i)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          commit(i);
                        } else if (e.key === 'Escape' && i in drafts) {
                          setDraft(i, undefined);
                        }
                      }}
                    />
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      ) : (
        root
      )}
    </div>
  );
};

export default Slider;
