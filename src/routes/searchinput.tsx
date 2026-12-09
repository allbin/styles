import { createFileRoute } from '@tanstack/react-router';
import GallerySearchInput from '@/views/gallery/GallerySearchInput';

export const Route = createFileRoute('/searchinput')({
  component: GallerySearchInput,
});
