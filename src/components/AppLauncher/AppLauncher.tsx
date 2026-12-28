import * as React from 'react';
import AppLauncherView, { type AppLauncherViewProps } from './AppLauncherView';
import { toLauncherItems } from './launcherApps';
import { useLauncherApps } from './useLauncherApps';

export interface AppLauncherProps extends Pick<
  AppLauncherViewProps,
  'align' | 'variant' | 'size' | 'round' | 'color' | 'className'
> {
  /** auth-api's base URL, for example `https://auth.example.com`. */
  authApiUrl: string;
  /**
   * The AllAuth id of the application the launcher is shown in, which is
   * marked as the current one. Without it, the current application is the one
   * whose home page the current address is under.
   */
  currentApplicationId?: string;
  /** Leave out the applications the user cannot sign in to. */
  hideLocked?: boolean;
}

/**
 * An IconButton for the top bar that opens a list of the AllAuth applications,
 * each with its description, to jump from one to another.
 *
 * The list comes from auth-api's `GET /applications` and is read with the
 * AllAuth session cookie, so the launcher works the same in every
 * application. Applications the user cannot sign in to are shown locked.
 */
const AppLauncher: React.FC<AppLauncherProps> = ({
  authApiUrl,
  currentApplicationId,
  hideLocked,
  ...viewProps
}) => {
  const { status, apps, reload } = useLauncherApps(authApiUrl);

  const items = React.useMemo(
    () =>
      toLauncherItems(apps, { authApiUrl, currentApplicationId, hideLocked }),
    [apps, authApiUrl, currentApplicationId, hideLocked],
  );

  return (
    <AppLauncherView
      status={status}
      items={items}
      onRetry={reload}
      {...viewProps}
    />
  );
};

export default AppLauncher;
