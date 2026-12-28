import { createFileRoute } from '@tanstack/react-router';
import GalleryAppLauncher from '@/views/gallery/GalleryAppLauncher';

export const Route = createFileRoute('/applauncher')({
  component: GalleryAppLauncher,
});
