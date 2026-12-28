import * as React from 'react';
import { useIntl } from 'react-intl';
import { cn } from '@/helpers/classnames';
import { IconApps, IconLock } from '@/icons';
import Button from '@/components/core/Button';
import Chip from '@/components/core/Chip';
import IconButton, { type IconButtonProps } from '@/components/core/IconButton';
import Image from '@/components/core/Image';
import Skeleton from '@/components/core/Skeleton';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
  type PopoverContentProps,
} from '@/components/core/Popover';
import type { LauncherItem } from './launcherApps';
import type { LauncherStatus } from './useLauncherApps';

const SKELETON_ROWS = 4;

export interface AppLauncherViewProps extends Pick<
  IconButtonProps,
  'variant' | 'size' | 'round' | 'color' | 'className'
> {
  status: LauncherStatus;
  items: LauncherItem[];
  /** Called by the retry button shown when the list could not be fetched. */
  onRetry?: () => void;
  /** Which edge of the button the panel lines up with. */
  align?: PopoverContentProps['align'];
  /** Open on mount. For the gallery and tests. */
  defaultOpen?: boolean;
}

const rowClassName =
  'h-auto w-full justify-start gap-3 px-2 py-2 text-left text-sm font-normal whitespace-normal hover:bg-background-200';

/** The first letter of the name, for an application without an icon. */
const Monogram: React.FC<{ name: string }> = ({ name }) => (
  <span
    aria-hidden="true"
    className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-500 text-base font-bold text-contrast-primary uppercase"
  >
    {name.trim().charAt(0)}
  </span>
);

const ItemIcon: React.FC<{ item: LauncherItem }> = ({ item }) => {
  const monogram = <Monogram name={item.name} />;
  if (!item.iconUrl) {
    return monogram;
  }
  return (
    <Image
      src={item.iconUrl}
      // Decorative: the name is right next to it.
      alt=""
      fallback={monogram}
      className="size-9 shrink-0 rounded-lg object-contain"
    />
  );
};

/** The name with the description under it. */
const ItemText: React.FC<{
  item: LauncherItem;
  /** Read after the name by screen readers. */
  note?: string;
}> = ({ item, note }) => (
  <span className="flex min-w-0 flex-1 flex-col">
    <span className="font-medium wrap-break-word">
      {item.name}
      {note && <span className="sr-only">, {note}</span>}
    </span>
    {item.description && (
      <span className="line-clamp-2 text-[0.8125rem] wrap-break-word text-text-700">
        {item.description}
      </span>
    )}
  </span>
);

const Item: React.FC<{ item: LauncherItem }> = ({ item }) => {
  const { formatMessage } = useIntl();

  if (item.locked) {
    const noAccess = formatMessage({
      id: 'app_launcher.no_access',
      defaultMessage: 'No access',
    });
    return (
      <div
        className={cn(
          'flex items-center border border-transparent text-text-700',
          rowClassName,
          'hover:bg-transparent',
        )}
      >
        <span className="shrink-0 opacity-40 grayscale">
          <ItemIcon item={item} />
        </span>
        <ItemText item={item} note={noAccess} />
        <span title={noAccess} className="shrink-0">
          <IconLock aria-hidden="true" className="size-4" />
        </span>
      </div>
    );
  }

  return (
    <Button
      variant="ghost"
      href={item.href}
      aria-current={item.current ? 'page' : undefined}
      // Without a home page the current application has nowhere to link to.
      disabled={item.href === undefined}
      className={cn(
        rowClassName,
        item.current &&
          // The selected look of a MenuItem.
          'bg-background-300 hover:bg-background-300',
      )}
    >
      <ItemIcon item={item} />
      <ItemText item={item} />
      {item.current && (
        // aria-current already says it to screen readers.
        <span aria-hidden="true" className="shrink-0">
          <Chip
            filled={false}
            name={formatMessage({
              id: 'app_launcher.current',
              defaultMessage: 'You are here',
            })}
            className="h-6 px-2 text-xs font-medium"
          />
        </span>
      )}
    </Button>
  );
};

/** Moves focus between the links with the arrow keys, Home and End. */
function handleListKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
  const links = Array.from(
    event.currentTarget.querySelectorAll<HTMLAnchorElement>('a[href]'),
  );
  const index = links.indexOf(document.activeElement as HTMLAnchorElement);
  if (index === -1) {
    return;
  }

  let next: number;
  if (event.key === 'Home') {
    next = 0;
  } else if (event.key === 'End') {
    next = links.length - 1;
  } else if (event.key === 'ArrowDown') {
    next = index + 1;
  } else if (event.key === 'ArrowUp') {
    next = index - 1;
  } else {
    return;
  }

  event.preventDefault();
  links[Math.min(Math.max(next, 0), links.length - 1)].focus();
}

/**
 * The app launcher without its data: an IconButton that opens a list of
 * applications, each with its description. `AppLauncher` is this with the
 * list fetched from auth-api.
 *
 * The button takes IconButton's look props, so it can match the other buttons
 * in the application's top bar.
 *
 * Renders nothing once the list is known to hold no other application than
 * the current one.
 */
const AppLauncherView: React.FC<AppLauncherViewProps> = ({
  status,
  items,
  onRetry,
  align = 'end',
  defaultOpen,
  ...buttonProps
}) => {
  const { formatMessage } = useIntl();
  const label = formatMessage({
    id: 'app_launcher.label',
    defaultMessage: 'Apps',
  });

  if (status === 'ready' && !items.some((item) => !item.current)) {
    return null;
  }

  return (
    <Popover defaultOpen={defaultOpen}>
      <PopoverTrigger asChild>
        <IconButton
          {...buttonProps}
          aria-label={label}
          icon={<IconApps aria-hidden="true" />}
        />
      </PopoverTrigger>
      <PopoverContent
        align={align}
        aria-label={label}
        className="max-h-(--radix-popover-content-available-height) w-90 overflow-y-auto p-1.5"
      >
        {status === 'loading' && (
          <div
            aria-busy="true"
            aria-label={formatMessage({
              id: 'app_launcher.loading',
              defaultMessage: 'Loading apps',
            })}
            className="flex flex-col gap-1"
          >
            {Array.from({ length: SKELETON_ROWS }, (_, index) => (
              <div key={index} className="flex items-center gap-3 p-2">
                <Skeleton variant="block" className="size-9 rounded-lg" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="w-24 text-sm" />
                  <Skeleton className="w-48 text-xs" />
                </div>
              </div>
            ))}
          </div>
        )}

        {status === 'error' && (
          <div role="alert" className="flex flex-col items-center gap-3 p-4">
            <p className="text-center text-sm">
              {formatMessage({
                id: 'app_launcher.error',
                defaultMessage: 'The apps could not be loaded.',
              })}
            </p>
            {onRetry && (
              <Button size="sm" onClick={onRetry}>
                {formatMessage({
                  id: 'app_launcher.retry',
                  defaultMessage: 'Try again',
                })}
              </Button>
            )}
          </div>
        )}

        {status === 'ready' && (
          <ul
            role="list"
            onKeyDown={handleListKeyDown}
            className="flex flex-col gap-1"
          >
            {items.map((item) => (
              <li key={item.id}>
                <Item item={item} />
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default AppLauncherView;
