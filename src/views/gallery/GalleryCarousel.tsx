import React from 'react';
import Carousel from '@/components/core/Carousel';
import Button from '@/components/core/Button';
import { IconArrowLeft, IconArrowRight } from '@/icons';

const slideClasses = [
  'bg-primary-300',
  'bg-blue-300',
  'bg-green-300',
  'bg-yellow-300',
];

const Slides = () =>
  slideClasses.map((className, i) => (
    <div
      key={className}
      className={`flex size-full items-center justify-center text-2xl font-semibold text-text-950 ${className}`}
    >
      Slide {i + 1}
    </div>
  ));

const GalleryCarousel: React.FC = () => {
  const [index, setIndex] = React.useState(0);
  const [customIndex, setCustomIndex] = React.useState(0);

  return (
    <div>
      <h2 className="mb-4">Carousel</h2>
      <h3>Default arrows and dots</h3>
      <div className="mb-8 rounded-md border border-primary-200 p-4">
        <Carousel
          index={index}
          onChange={setIndex}
          aria-label="Example slides"
          className="h-56 max-w-xl rounded-md"
        >
          {Slides()}
        </Carousel>
      </div>
      <h3>Custom nav buttons, no dots</h3>
      <div className="mb-8 rounded-md border border-primary-200 p-4">
        <Carousel
          index={customIndex}
          onChange={setCustomIndex}
          aria-label="Custom slides"
          indicators={false}
          className="h-40 max-w-xl rounded-md"
          renderNavButton={({ onClick, direction, label }) => (
            <Button
              size="sm"
              variant="filled"
              className="mx-2"
              onClick={onClick}
              startIcon={
                direction === 'prev' ? (
                  <IconArrowLeft aria-hidden="true" />
                ) : undefined
              }
              endIcon={
                direction === 'next' ? (
                  <IconArrowRight aria-hidden="true" />
                ) : undefined
              }
            >
              {label}
            </Button>
          )}
        >
          {Slides()}
        </Carousel>
      </div>
    </div>
  );
};

export default GalleryCarousel;
