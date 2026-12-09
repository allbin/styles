import { createFileRoute } from '@tanstack/react-router';
import GalleryCarousel from '@/views/gallery/GalleryCarousel';

export const Route = createFileRoute('/carousel')({
  component: GalleryCarousel,
});
