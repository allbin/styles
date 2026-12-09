import * as React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import type { MessageValue, NoMessageValues } from 'react-intl';
import { cn } from '@/helpers/classnames';
import { IconChevronLeft, IconChevronRight } from '@/icons';
import IconButton from './IconButton';

// Typed, so formatMessage requires the values each message uses.
const messages = defineMessages<{
  readonly previous: NoMessageValues;
  readonly next: NoMessageValues;
  readonly goTo: { readonly number: MessageValue };
  readonly slide: {
    readonly number: MessageValue;
    readonly total: MessageValue;
  };
}>({
  previous: { id: 'carousel.previous', defaultMessage: 'Previous slide' },
  next: { id: 'carousel.next', defaultMessage: 'Next slide' },
  goTo: { id: 'carousel.go_to', defaultMessage: 'Go to slide {number}' },
  slide: {
    id: 'carousel.slide_label',
    defaultMessage: 'Slide {number} of {total}',
  },
});

export interface CarouselNavButtonProps {
  onClick: () => void;
  direction: 'prev' | 'next';
  label: string;
}

export interface CarouselProps {
  /** Controlled index of the visible slide. */
  index: number;
  onChange: (next: number) => void;
  children: React.ReactNode;
  /** Names the carousel for screen readers, for example "Product photos". */
  'aria-label'?: string;
  /** Sizes the slide area, for example `h-[200px]`. */
  className?: string;
  indicators?: boolean;
  /** Replaces the default arrow buttons. */
  renderNavButton?: (props: CarouselNavButtonProps) => React.ReactNode;
}

const DefaultNavButton = ({
  onClick,
  direction,
  label,
}: CarouselNavButtonProps) => (
  <IconButton
    variant="filled"
    size="sm"
    round
    aria-label={label}
    onClick={onClick}
    className="mx-1 shadow-md"
    icon={
      direction === 'prev' ? (
        <IconChevronLeft aria-hidden="true" />
      ) : (
        <IconChevronRight aria-hidden="true" />
      )
    }
  />
);

/** Shows one slide at a time, with arrows and dots that wrap at both ends. */
const Carousel: React.FC<CarouselProps> = ({
  index,
  onChange,
  children,
  'aria-label': ariaLabel,
  className,
  indicators = true,
  renderNavButton,
}) => {
  const intl = useIntl();
  const slides = React.Children.toArray(children);
  const count = slides.length;

  if (count === 0) {
    return null;
  }

  // An index left over from a longer list of slides shows the last one.
  const current = Math.min(Math.max(index, 0), count - 1);
  const step = (delta: number) => onChange((current + delta + count) % count);
  const navButton =
    renderNavButton ??
    ((props: CarouselNavButtonProps) => <DefaultNavButton {...props} />);

  return (
    <section
      aria-label={ariaLabel}
      className={cn('relative overflow-hidden', className)}
    >
      {/* Announces the slide that comes into view after a button press. */}
      <div
        role="group"
        aria-live="polite"
        aria-label={intl.formatMessage(messages.slide, {
          number: current + 1,
          total: count,
        })}
        className="size-full"
      >
        {slides[current]}
      </div>
      {count > 1 && (
        <>
          <div className="absolute inset-y-0 left-0 flex items-center">
            {navButton({
              onClick: () => step(-1),
              direction: 'prev',
              label: intl.formatMessage(messages.previous),
            })}
          </div>
          <div className="absolute inset-y-0 right-0 flex items-center">
            {navButton({
              onClick: () => step(1),
              direction: 'next',
              label: intl.formatMessage(messages.next),
            })}
          </div>
        </>
      )}
      {indicators && count > 1 && (
        <div className="absolute inset-x-0 bottom-1 flex justify-center">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={intl.formatMessage(messages.goTo, { number: i + 1 })}
              aria-current={i === current ? 'true' : undefined}
              onClick={() => onChange(i)}
              // The padding gives the small dot a larger hit area.
              className="group rounded-full p-1 focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:outline-hidden"
            >
              <span
                className={cn(
                  'block size-2 rounded-full shadow-[0_0_0_1px] shadow-text-950/40 transition-colors',
                  i === current
                    ? 'bg-background-50'
                    : 'bg-background-50/50 group-hover:bg-background-50/80',
                )}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  );
};

export default Carousel;
