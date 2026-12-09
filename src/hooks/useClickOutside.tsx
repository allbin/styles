import { RefObject, useEffect, useLayoutEffect, useRef } from 'react';

/**
 * Calls `handleOnClickOutside` when a pointer press lands outside every one of
 * `refs`.
 *
 * `clickEnabled` is inverted on purpose: the listener is only attached while it
 * is `false`. Callers set it `false` while their popup is open (often as
 * `!isOpen`), so a closed popup costs no document listener and the press that
 * opened it cannot close it again straight away.
 *
 * `refs` and the handler are read through a ref, so callers can pass an inline
 * array and an inline function without the listener being re-attached on every
 * render; only `clickEnabled` attaches and detaches it.
 */
const useClickOutside = (
  refs: RefObject<HTMLElement | null>[],
  clickEnabled: boolean,
  handleOnClickOutside: (event: MouseEvent | TouchEvent) => void,
) => {
  const latest = useRef({ refs, handleOnClickOutside });
  // Updated after every render, before any press can reach the listener.
  useLayoutEffect(() => {
    latest.current = { refs, handleOnClickOutside };
  });

  useEffect(() => {
    if (clickEnabled) {
      return;
    }
    const listener = (event: MouseEvent | TouchEvent) => {
      const { refs, handleOnClickOutside } = latest.current;
      if (!refs.some((ref) => ref.current?.contains(event.target as Node))) {
        handleOnClickOutside(event);
      }
    };
    document.addEventListener('mousedown', listener);
    document.addEventListener('touchstart', listener);
    return () => {
      document.removeEventListener('mousedown', listener);
      document.removeEventListener('touchstart', listener);
    };
  }, [clickEnabled]);
};

export default useClickOutside;
