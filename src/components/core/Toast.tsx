/* INFO:
// Place <Toast/> once in App.tsx (react-toastify injects its own CSS).
// ThemeContext puts the theme class on <html>, so the toasts, which render in
// place, and portalled components (Dialog, Dropdown lists, tooltips), which
// render on <body>, all follow the theme wherever they render.
// Import and use toast() from hooks/useToast.tsx to show a toast.
import { toast } from '@/hooks/useToast';
const App: React.FC = () => {
  return (
    <div className="relative min-h-full w-full font-sans font-light">
      <div className="relative h-screen w-full overflow-x-hidden bg-background-50 text-text-900">
        <RouterProvider router={router} />
      </div>
      <Toast />
    </div>
  );
};*/

import React from 'react';
import {
  ToastContainer,
  ToastContainerProps,
  ToastTransitionProps,
} from 'react-toastify';
import { useIntl } from 'react-intl';
import { cn } from '@/helpers/classnames';
import { IconXmark } from '@/icons';
import { useAnimations } from '@/stores/animations';

const contextClass = {
  success: 'bg-green-500 text-contrast-green',
  error: 'bg-red-600 text-contrast-red',
  info: 'bg-blue-600 text-contrast-blue',
  warning: 'bg-yellow-500 text-contrast-yellow',
  default: 'bg-background-50 border border-text-800 text-text-800',
};

/**
 * Shows and removes toasts without animating them. A cssTransition with
 * classes that have no animation would never fire `animationend`, so toasts
 * would never start their autoClose timer or leave after being closed. Defined
 * at module scope: a component type created during render would remount every
 * toast on each re-render of <Toast/>.
 */
const NoTransition: React.FC<ToastTransitionProps> = ({
  children,
  isIn,
  done,
  playToast,
}) => {
  React.useEffect(() => {
    playToast();
    // Once, when the toast mounts, as react-toastify's own transitions do.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  React.useLayoutEffect(() => {
    if (!isIn) {
      done();
    }
    // Only when the toast is closed; `done` is a new function every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isIn]);
  return <>{children}</>;
};

interface ToastProps extends ToastContainerProps {
  /** Animate toasts in and out. Follows the user's animation setting
   * (`@/stores/animations`) when left out. */
  animations?: boolean;
}

const Toast: React.FC<ToastProps> = ({ animations, ...props }) => {
  const { formatMessage } = useIntl();
  const animationsEnabled = useAnimations((state) => state.enabled);

  const specialProps: ToastContainerProps = {};

  if (!(animations ?? animationsEnabled)) {
    specialProps.transition = NoTransition;
  }

  return (
    <ToastContainer
      icon={false}
      hideProgressBar={true}
      newestOnTop={true}
      autoClose={5000}
      position="bottom-right"
      className={cn('flex flex-col gap-2 p-1 max-[480px]:p-0')}
      {...specialProps}
      closeButton={({ closeToast, type }) => (
        <button
          type="button"
          onClick={closeToast}
          className="size-fit min-h-9 pr-1.5"
          aria-label={formatMessage({
            id: 'toast.close',
            defaultMessage: 'Close message',
          })}
        >
          <div
            className={cn(
              'flex size-fit items-center justify-center rounded-full p-1 transition-colors hover:bg-white/30',
              type === 'default' && 'hover:bg-background-950/20',
            )}
          >
            <IconXmark className="size-5" aria-hidden="true" />
          </div>
        </button>
      )}
      // Replaces react-toastify's default toast classes, so the width they set
      // (--toastify-toast-width, less the container padding) is set here.
      toastClassName={(context) =>
        cn(
          'w-78 max-[480px]:w-full',
          contextClass[context?.type || 'default'],
          'flex min-h-11 justify-between overflow-hidden rounded-md p-1 shadow-[0_0_0_1px_#fff]',
        )
      }
      {...props}
    />
  );
};

export interface ToastMsgProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  /** Shown under the text, e.g. a "Reload" Button. Pair it with
   * `autoClose: false` so the toast stays until the user has acted on it. */
  action?: React.ReactNode;
}

export const ToastMsg: React.FC<ToastMsgProps> = ({
  title,
  description,
  icon,
  action,
}) => {
  return (
    // Padding and sizing that react-toastify's toast body wrapper gave before v11.
    <div className="my-auto flex flex-1 items-start gap-1 p-1.5">
      <span className="flex size-fit">{icon}</span>
      <span className="flex flex-col">
        <p className="leading-relaxed">{title}</p>
        {description && <p className="text-sm">{description}</p>}
        {action && <span className="mt-2 flex gap-2">{action}</span>}
      </span>
    </div>
  );
};

export default Toast;
