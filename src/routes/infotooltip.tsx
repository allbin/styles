import { createFileRoute } from '@tanstack/react-router';
import GalleryInfoTooltip from '@/views/gallery/GalleryInfoTooltip';

export const Route = createFileRoute('/infotooltip')({
  component: GalleryInfoTooltip,
});
