import { createFileRoute } from '@tanstack/react-router';
import GalleryImage from '@/views/gallery/GalleryImage';

export const Route = createFileRoute('/image')({
  component: GalleryImage,
});
