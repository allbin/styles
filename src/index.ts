/**
 * What `@allbin/ui` exports. Everything an application imports from the
 * package comes through here; the gallery imports the same files directly.
 */
export { default as AppLauncher } from './components/AppLauncher/AppLauncher';
export type { AppLauncherProps } from './components/AppLauncher/AppLauncher';
export { default as AppLauncherView } from './components/AppLauncher/AppLauncherView';
export type { AppLauncherViewProps } from './components/AppLauncher/AppLauncherView';
export {
  fetchLauncherApps,
  getLauncherIconUrl,
  toLauncherItems,
} from './components/AppLauncher/launcherApps';
export type {
  LauncherApp,
  LauncherItem,
  LauncherItemOptions,
} from './components/AppLauncher/launcherApps';
export {
  resetLauncherApps,
  useLauncherApps,
} from './components/AppLauncher/useLauncherApps';
export type {
  LauncherAppsState,
  LauncherStatus,
} from './components/AppLauncher/useLauncherApps';

/**
 * The components' texts by locale, for the application's IntlProvider:
 * `messages={{ ...messages.sv, ...ownMessages }}`.
 */
export { locales as messages } from './locales/locale-config';
export type { SupportedLocale } from './locales/locale-config';
