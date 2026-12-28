import * as React from 'react';
import { fetchLauncherApps, type LauncherApp } from './launcherApps';

export type LauncherStatus = 'loading' | 'ready' | 'error';

export interface LauncherAppsState {
  status: LauncherStatus;
  apps: LauncherApp[];
  /** Fetches the list again, for a retry after an error. */
  reload: () => void;
}

/**
 * One request per auth-api for the whole page: the list is the same wherever
 * the launcher is mounted.
 *
 * The list belongs to the AllAuth session it was fetched with, and is kept
 * until the page loads again. Logging out and in goes through AllAuth, which
 * loads the page again. An application that changes user without that calls
 * `resetLauncherApps`.
 */
const requests = new Map<string, Promise<LauncherApp[]>>();

/** Raised by every reset, so mounted launchers fetch again. */
let generation = 0;
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const getGeneration = () => generation;

function requestLauncherApps(authApiUrl: string): Promise<LauncherApp[]> {
  let request = requests.get(authApiUrl);
  if (!request) {
    request = fetchLauncherApps(authApiUrl);
    requests.set(authApiUrl, request);
    // A failed request is not kept, so the next mount or a retry asks again.
    request.catch(() => {
      if (requests.get(authApiUrl) === request) {
        requests.delete(authApiUrl);
      }
    });
  }
  return request;
}

/**
 * Forgets the fetched list, and makes every mounted launcher fetch it again.
 * For an application that changes user without loading the page again.
 */
export function resetLauncherApps(): void {
  requests.clear();
  generation += 1;
  listeners.forEach((listener) => listener());
}

/** The applications for the launcher, from auth-api's `GET /applications`. */
export function useLauncherApps(authApiUrl: string): LauncherAppsState {
  const [result, setResult] = React.useState<{
    key: string;
    status: LauncherStatus;
    apps: LauncherApp[];
  }>({ key: '', status: 'loading', apps: [] });
  const currentGeneration = React.useSyncExternalStore(
    subscribe,
    getGeneration,
    getGeneration,
  );

  const key = `${authApiUrl}#${currentGeneration}`;

  React.useEffect(() => {
    let cancelled = false;
    requestLauncherApps(authApiUrl).then(
      (apps) => {
        if (!cancelled) {
          setResult({ key, status: 'ready', apps });
        }
      },
      () => {
        if (!cancelled) {
          setResult({ key, status: 'error', apps: [] });
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [authApiUrl, key]);

  // A result for another URL or from before a reset is stale: loading again.
  const isCurrent = result.key === key;

  return {
    status: isCurrent ? result.status : 'loading',
    apps: isCurrent ? result.apps : [],
    reload: resetLauncherApps,
  };
}
