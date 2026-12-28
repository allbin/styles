import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import pkg from './package.json' with { type: 'json' };

// Builds the npm package (@allbin/ui) from src/index.ts into lib/. The gallery
// site is built by vite.config.mts into dist/.

// Everything the package imports from other packages is left as an import for
// the application's bundler, so React and the rest are not bundled twice.
const declared = new Set([
  ...Object.keys(pkg.dependencies),
  ...Object.keys(pkg.peerDependencies),
]);

const packageName = (id: string): string =>
  id
    .split('/')
    .slice(0, id.startsWith('@') ? 2 : 1)
    .join('/');

const isExternal = (id: string): boolean => {
  const isOwnFile =
    id.startsWith('.') ||
    id.startsWith('@/') ||
    id.startsWith('\0') ||
    path.isAbsolute(id);
  if (isOwnFile) {
    return false;
  }
  // A package that is only a devDependency is missing where the package is
  // installed, so the build stops instead of bundling it in silently.
  if (!declared.has(packageName(id))) {
    throw new Error(
      `${id} is imported by the package but is not in dependencies or peerDependencies`,
    );
  }
  return true;
};

export default defineConfig({
  plugins: [react()],
  publicDir: false,
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    outDir: 'lib',
    emptyOutDir: true,
    sourcemap: true,
    // Left readable: the application minifies, and its Tailwind reads the
    // class names from this file.
    minify: false,
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/index.ts'),
      formats: ['es'],
      fileName: () => 'index.mjs',
    },
    rollupOptions: {
      external: isExternal,
    },
  },
});
