import { createFileRoute } from '@tanstack/react-router';
import GalleryAlert from '@/views/gallery/GalleryAlert';

export const Route = createFileRoute('/alert')({
  component: GalleryAlert,
});
