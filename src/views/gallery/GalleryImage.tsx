import React from 'react';
import Image from '@/components/core/Image';
import Button from '@/components/core/Button';
import { IconUser } from '@/icons';

// Inline, so the gallery needs no network or asset to show a working image.
const workingSrc = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="96" viewBox="0 0 160 96"><rect width="160" height="96" rx="8" fill="#2563eb"/><circle cx="48" cy="40" r="14" fill="#fde047"/><path d="M0 96 56 52l32 26 24-18 48 36Z" fill="#16a34a"/></svg>',
)}`;

const GalleryImage: React.FC = () => {
  // A new src for every press, so the failing image starts over.
  const [brokenSrc, setBrokenSrc] = React.useState('/missing-image.png');

  return (
    <div>
      <h2 className="mb-4">Image</h2>
      <p className="mb-4 max-w-2xl">
        An img that tries again after it fails: when the browser comes back
        online, and on a timer that doubles from one second, six times. Watch
        the network tab for the retries of the broken image.
      </p>
      <h3>Loads</h3>
      <div className="mb-8 flex flex-wrap gap-4 rounded-md border border-primary-200 p-4">
        <Image src={workingSrc} alt="A drawn landscape" width={160} />
      </div>
      <h3>Fails, with and without a fallback</h3>
      <div className="mb-8 flex flex-wrap items-center gap-4 rounded-md border border-primary-200 p-4">
        <Image
          src={brokenSrc}
          alt="Profile photo"
          className="size-16 rounded-full object-cover"
          fallback={
            <span
              role="img"
              aria-label="Profile photo"
              className="flex size-16 items-center justify-center rounded-full bg-background-300 text-text-700"
            >
              <IconUser className="size-8" aria-hidden="true" />
            </span>
          }
        />
        <Image
          src={brokenSrc}
          alt="Broken image without fallback"
          className="h-16"
        />
        <Button
          onClick={() => setBrokenSrc(`/missing-image.png?t=${Date.now()}`)}
        >
          Change src (resets the retries)
        </Button>
      </div>
    </div>
  );
};

export default GalleryImage;
