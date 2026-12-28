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
 * the launcher is mounted, and it does not change while the page is open.
 */
const requests = new Map<string, Promise<LauncherApp[]>>();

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

/** Forgets the fetched lists. For tests. */
export function clearLauncherAppsCache(): void {
  requests.clear();
}

/** The applications for the launcher, from auth-api's `GET /applications`. */
export function useLauncherApps(authApiUrl: string): LauncherAppsState {
  const [result, setResult] = React.useState<{
    key: string;
    status: LauncherStatus;
    apps: LauncherApp[];
  }>({ key: '', status: 'loading', apps: [] });
  const [attempt, setAttempt] = React.useState(0);

  const key = `${authApiUrl}#${attempt}`;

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

  const reload = React.useCallback(() => {
    requests.delete(authApiUrl);
    setAttempt((current) => current + 1);
  }, [authApiUrl]);

  // A result for another URL or an earlier attempt is stale: loading again.
  const isCurrent = result.key === key;

  return {
    status: isCurrent ? result.status : 'loading',
    apps: isCurrent ? result.apps : [],
    reload,
  };
}
