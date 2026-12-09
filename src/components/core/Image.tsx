import * as React from 'react';

const MAX_TIMED_RETRIES = 6;
const FIRST_RETRY_DELAY = 1000;

export interface ImageProps extends React.ComponentPropsWithRef<'img'> {
  /**
   * Shown in place of the image while it has failed to load, for example an
   * icon or initials. Without it, the browser's broken-image box shows.
   */
  fallback?: React.ReactNode;
}

/**
 * An <img> that tries again when it fails to load.
 *
 * Browsers never retry an image that failed, so one requested while the
 * network was down (for example right after the computer wakes from sleep)
 * stays broken until the page reloads. This remounts the <img>, which makes
 * the browser request it again: when the connection comes back, and on a
 * timer that doubles from one second, six times.
 */
const Image: React.FC<ImageProps> = ({ onError, fallback, ...props }) => {
  const [attempt, setAttempt] = React.useState(0);
  const [failed, setFailed] = React.useState(false);

  // A new source starts over with a fresh set of retries.
  const [prevSrc, setPrevSrc] = React.useState(props.src);
  if (prevSrc !== props.src) {
    setPrevSrc(props.src);
    setAttempt(0);
    setFailed(false);
  }

  React.useEffect(() => {
    if (!failed) {
      return;
    }

    const retry = () => {
      setFailed(false);
      setAttempt((current) => current + 1);
    };

    window.addEventListener('online', retry);
    const timer =
      attempt < MAX_TIMED_RETRIES
        ? setTimeout(retry, FIRST_RETRY_DELAY * 2 ** attempt)
        : undefined;

    return () => {
      window.removeEventListener('online', retry);
      clearTimeout(timer);
    };
  }, [failed, attempt]);

  const handleError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    setFailed(true);
    onError?.(event);
  };

  if (failed && fallback !== undefined) {
    return <>{fallback}</>;
  }

  return <img key={attempt} {...props} onError={handleError} />;
};

export default Image;
