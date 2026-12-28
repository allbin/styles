import React from 'react';
import AppLauncherView from '@/components/AppLauncher/AppLauncherView';
import type { LauncherItem } from '@/components/AppLauncher/launcherApps';
import { galleryLauncherItems } from './appLauncherFixtures';

const manyItems: LauncherItem[] = [
  ...galleryLauncherItems,
  ...[
    'Biljettkontroll',
    'Depå',
    'Fordonsöversikt',
    'Kundtjänst och återköp',
    'Rapporter',
    'Trafikledning',
  ].map((name, index) => ({
    id: name,
    name,
    description:
      index % 2 === 0
        ? 'En längre beskrivning som visar hur två rader text ser ut i listan innan den kortas av'
        : '',
    href: 'https://example.com/',
    current: false,
    locked: false,
  })),
];

const exampleClassName =
  'mb-8 flex flex-wrap items-center gap-2 rounded-md border border-primary-200 p-4';

const GalleryAppLauncher: React.FC = () => {
  const [status, setStatus] = React.useState<'error' | 'loading'>('error');

  return (
    <div>
      <h2 className="mb-4">AppLauncher</h2>
      <p className="mb-4 max-w-2xl">
        An IconButton for the top bar that opens a list of the AllAuth
        applications, each with its description. <code>AppLauncher</code>{' '}
        fetches the list from auth-api; the examples here use{' '}
        <code>AppLauncherView</code> with fixed items.
      </p>

      <h3>Applications</h3>
      <p className="mb-2 max-w-2xl">
        Sorted by name. The current application is marked, and one the user
        cannot sign in to is shown locked. An application without an icon gets
        its first letter, and one without a description shows only its name.
      </p>
      <div className={exampleClassName}>
        <AppLauncherView
          status="ready"
          items={galleryLauncherItems}
          align="start"
        />
      </div>

      <h3>The button</h3>
      <p className="mb-2 max-w-2xl">
        An IconButton, with its variant, size, round and color props, to match
        the other buttons in the top bar.
      </p>
      <div className={exampleClassName}>
        <AppLauncherView
          status="ready"
          items={galleryLauncherItems}
          align="start"
          variant="filled"
        />
        <AppLauncherView
          status="ready"
          items={galleryLauncherItems}
          align="start"
          variant="ghost"
          round
          size="lg"
        />
        <AppLauncherView
          status="ready"
          items={galleryLauncherItems}
          align="start"
          size="sm"
        />
      </div>

      <h3>Many applications</h3>
      <p className="mb-2 max-w-2xl">
        The list scrolls when it is taller than the space below the button.
      </p>
      <div className={exampleClassName}>
        <AppLauncherView status="ready" items={manyItems} align="start" />
      </div>

      <h3>Loading</h3>
      <div className={exampleClassName}>
        <AppLauncherView status="loading" items={[]} align="start" />
      </div>

      <h3>Failed to load</h3>
      <p className="mb-2 max-w-2xl">
        The retry button fetches the list again. Here it loads for a moment and
        fails again.
      </p>
      <div className={exampleClassName}>
        <AppLauncherView
          status={status}
          items={[]}
          align="start"
          onRetry={() => {
            setStatus('loading');
            setTimeout(() => setStatus('error'), 1200);
          }}
        />
      </div>

      <h3>Only the current application</h3>
      <p className="mb-2 max-w-2xl">
        With nowhere else to go, the button is not rendered.
      </p>
      <div className={exampleClassName}>
        <AppLauncherView
          status="ready"
          items={galleryLauncherItems.filter((item) => item.current)}
        />
        <span className="text-sm text-text-700">(nothing here)</span>
      </div>
    </div>
  );
};

export default GalleryAppLauncher;
