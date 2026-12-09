import React from 'react';
import InfoTooltip from '@/components/core/InfoTooltip';

const GalleryInfoTooltip: React.FC = () => {
  return (
    <div>
      <h2 className="mb-4">InfoTooltip</h2>
      <h3>Next to a label</h3>
      <div className="mb-8 flex flex-col gap-3 rounded-md border border-primary-200 p-4">
        <div className="flex items-center gap-1">
          <span className="font-medium">Monthly price</span>
          <InfoTooltip
            label="About the monthly price"
            content="Charged on the first of each month, including VAT."
          />
        </div>
        <div className="flex items-center gap-1">
          <span className="font-medium">Multiline</span>
          <InfoTooltip
            content={
              'Newlines start new rows.\nHover, focus with the keyboard or tap to open.\nEscape closes it.'
            }
          />
        </div>
      </div>
      <h3>Inside a scrolling container (not clipped)</h3>
      <div className="mb-8 h-24 overflow-auto rounded-md border border-primary-200 p-4">
        <div className="flex items-center gap-1">
          <span>Scroll area</span>
          <InfoTooltip content="Fixed positioning keeps this tooltip from being clipped by the scrolling box." />
        </div>
        <div className="h-40" />
      </div>
    </div>
  );
};

export default GalleryInfoTooltip;
