import { createFileRoute } from '@tanstack/react-router';
import GalleryTable from '@/views/gallery/GalleryTable';

export const Route = createFileRoute('/table')({
  component: GalleryTable,
});
