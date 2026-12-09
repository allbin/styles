import { createFileRoute } from '@tanstack/react-router';
import GalleryBadgeChip from '@/views/gallery/GalleryBadgeChip';

export const Route = createFileRoute('/badge')({
  component: GalleryBadgeChip,
});
