/**
 * One application as auth-api's `GET /applications` returns it
 * (`ApplicationWithAccess`): every application the session's email has access
 * to, and every other one that is listed for users without access.
 */
export interface LauncherApp {
  id: string;
  name: string;
  /** Empty when no description is set. */
  description: string;
  /** The page the launcher links to. Omitted when none is set in AllAuth. */
  home_uri?: string;
  /** When the icon was last uploaded. Omitted when there is no icon. */
  icon_updated_at?: string;
  /** Whether the session's email can sign in to the application. */
  access: boolean;
}

/** What the launcher shows for one application. */
export interface LauncherItem {
  id: string;
  name: string;
  description: string;
  iconUrl?: string;
  /** Where the item links to. Missing on a locked item. */
  href?: string;
  /** The application the user is in now. */
  current: boolean;
  /** Listed, but the user cannot sign in to it. */
  locked: boolean;
}

export interface LauncherItemOptions {
  /** auth-api's base URL, for the icons. */
  authApiUrl: string;
  /**
   * The application the launcher is shown in. Without it, the current
   * application is the one whose home page the current address is under.
   */
  currentApplicationId?: string;
  /** Leave out the applications the user cannot sign in to. */
  hideLocked?: boolean;
  /** The current address. Defaults to the window's. */
  location?: string;
}

const trimSlashes = (url: string): string => url.replace(/\/+$/, '');

/** `GET /applications/{id}/icon`, undefined when the application has no icon. */
export function getLauncherIconUrl(
  authApiUrl: string,
  app: Pick<LauncherApp, 'id' | 'icon_updated_at'>,
): string | undefined {
  if (!app.icon_updated_at) {
    return undefined;
  }
  const version = encodeURIComponent(app.icon_updated_at);
  return `${trimSlashes(authApiUrl)}/applications/${app.id}/icon?v=${version}`;
}

/**
 * The application whose home page the address is under. The longest match
 * wins, so two applications on one host (as on localhost) are told apart by
 * their paths.
 */
function findCurrentByLocation(
  apps: LauncherApp[],
  location: string,
): string | undefined {
  let best: { id: string; length: number } | undefined;
  for (const app of apps) {
    if (!app.home_uri) {
      continue;
    }
    const home = trimSlashes(app.home_uri);
    const isUnder =
      location === home ||
      location.startsWith(`${home}/`) ||
      location.startsWith(`${home}?`) ||
      location.startsWith(`${home}#`);
    if (isUnder && (!best || home.length > best.length)) {
      best = { id: app.id, length: home.length };
    }
  }
  return best?.id;
}

/**
 * The launcher's items, sorted by name.
 *
 * An application the user can sign in to but that has no home page set cannot
 * be linked to, so it is left out, unless it is the current one.
 */
export function toLauncherItems(
  apps: LauncherApp[],
  {
    authApiUrl,
    currentApplicationId,
    hideLocked = false,
    location = typeof window === 'undefined' ? '' : window.location.href,
  }: LauncherItemOptions,
): LauncherItem[] {
  const currentId =
    currentApplicationId ?? findCurrentByLocation(apps, location);

  return apps
    .map((app): LauncherItem => {
      const current = app.id === currentId;
      return {
        id: app.id,
        name: app.name,
        description: app.description,
        iconUrl: getLauncherIconUrl(authApiUrl, app),
        // Never an empty link: an application without a home page has none.
        href: (app.access && app.home_uri) || undefined,
        current,
        // The user is in the current application, whatever `access` says.
        locked: !app.access && !current,
      };
    })
    .filter((item) => {
      if (item.current) {
        return true;
      }
      if (item.locked) {
        return !hideLocked;
      }
      return !!item.href;
    })
    .sort((a, b) =>
      a.name.localeCompare(b.name, 'sv', { sensitivity: 'base' }),
    );
}

function isLauncherApp(value: unknown): value is LauncherApp {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const app = value as Record<string, unknown>;
  return (
    typeof app.id === 'string' &&
    typeof app.name === 'string' &&
    typeof app.access === 'boolean'
  );
}

/**
 * Fetches the launcher's applications. Authenticates with the AllAuth session
 * cookie, not the application's bearer token, so the request is the same from
 * every application.
 */
export async function fetchLauncherApps(
  authApiUrl: string,
  signal?: AbortSignal,
): Promise<LauncherApp[]> {
  const response = await fetch(`${trimSlashes(authApiUrl)}/applications`, {
    credentials: 'include',
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!response.ok) {
    throw new Error(`Listing applications failed: ${response.status}`);
  }
  const body: unknown = await response.json();
  if (!Array.isArray(body)) {
    throw new Error('Listing applications failed: not a list');
  }
  return body.filter(isLauncherApp).map((app) => ({
    ...app,
    description: typeof app.description === 'string' ? app.description : '',
  }));
}
