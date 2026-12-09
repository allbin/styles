import React from 'react';
import LinearProgress from '@/components/core/LinearProgress';
import Skeleton from '@/components/core/Skeleton';
import Button from '@/components/core/Button';

const GalleryProgress: React.FC = () => {
  const [value, setValue] = React.useState(30);

  return (
    <div>
      <h2 className="mb-4">LinearProgress</h2>
      <h3>Determinate</h3>
      <div className="mb-8 flex flex-col gap-4 rounded-md border border-primary-200 p-4">
        <LinearProgress value={value} aria-label="Upload progress" />
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={() => setValue((v) => Math.max(0, v - 10))}
          >
            -10
          </Button>
          <Button
            size="sm"
            onClick={() => setValue((v) => Math.min(100, v + 10))}
          >
            +10
          </Button>
          <span className="self-center">{value}%</span>
        </div>
      </div>
      <h3>Indeterminate</h3>
      <div className="mb-8 flex flex-col gap-4 rounded-md border border-primary-200 p-4">
        <LinearProgress />
        <LinearProgress className="h-2" aria-label="Thicker bar" />
      </div>

      <h2 className="mb-4">Skeleton</h2>
      <h3>Variants</h3>
      <div
        aria-busy="true"
        className="mb-8 flex flex-col gap-4 rounded-md border border-primary-200 p-4"
      >
        <div className="flex items-center gap-3">
          <Skeleton variant="circle" />
          <div className="flex grow flex-col gap-1">
            <Skeleton className="w-1/3" />
            <Skeleton className="w-1/2 text-sm" />
          </div>
        </div>
        <h3 className="text-2xl">
          <Skeleton className="w-64" />
        </h3>
        <p>
          A text skeleton sits on the line it replaces:{' '}
          <Skeleton className="w-24" /> and takes the font size.
        </p>
        <Skeleton variant="block" />
        <Skeleton variant="block" className="h-8 w-48 rounded-md" />
      </div>
    </div>
  );
};

export default GalleryProgress;
