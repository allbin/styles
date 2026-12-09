import { createFileRoute } from '@tanstack/react-router';
import GalleryAnimations from '@/views/gallery/GalleryAnimations';

export const Route = createFileRoute('/animations')({
  component: GalleryAnimations,
});
