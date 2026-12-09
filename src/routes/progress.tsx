import { createFileRoute } from '@tanstack/react-router';
import GalleryProgress from '@/views/gallery/GalleryProgress';

export const Route = createFileRoute('/progress')({
  component: GalleryProgress,
});
