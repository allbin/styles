import { useEffect } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import type {
  AutoAnimateOptions,
  AutoAnimationPlugin,
} from '@formkit/auto-animate';
import { useAnimations } from '@/stores/animations';

/**
 * Ported from trafikportalen-ui. `useAutoAnimate` that follows the user's
 * animation preference (`@/stores/animations`). auto-animate drives its motion
 * through the Web Animations API, which the `.no-animations` CSS rules can't
 * reach, so it is switched on and off from the store instead.
 *
 * With animations off the ref still works: elements are added, removed and
 * moved instantly, without a transition.
 *
 * @example
 * const [listRef] = useAutoAnimateConditional<HTMLUListElement>();
 * return <ul ref={listRef}>{items.map(...)}</ul>;
 */
export const useAutoAnimateConditional = <T extends Element = Element>(
  options?: Partial<AutoAnimateOptions> | AutoAnimationPlugin,
): [React.RefCallback<T>, (enabled: boolean) => void] => {
  const enabled = useAnimations((state) => state.enabled);
  const [ref, enable] = useAutoAnimate<T>(options);

  // In an effect rather than during render, as the apps' versions did:
  // `enable` changes the animation controller, a side effect.
  useEffect(() => {
    enable(enabled);
  }, [enable, enabled]);

  return [ref, enable];
};
