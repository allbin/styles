import { createFileRoute } from '@tanstack/react-router';
import GalleryPopoverMenu from '@/views/gallery/GalleryPopoverMenu';

export const Route = createFileRoute('/popover')({
  component: GalleryPopoverMenu,
});
