import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * The user's animation preference. `system` follows the OS "reduce motion"
 * setting, live; `enabled` and `disabled` override it.
 */
export type AnimationMode = 'system' | 'enabled' | 'disabled';

interface AnimationState {
  mode: AnimationMode;
  /** Whether animations are on right now, resolved from `mode`. */
  enabled: boolean;
  setMode: (mode: AnimationMode) => void;
  /** Switches between `enabled` and `disabled`, leaving `system`. */
  toggleEnabled: () => void;
}

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

const getSystemPreference = (): boolean => {
  if (typeof window === 'undefined') return true;
  // matchMedia is missing in some test environments (jsdom).
  return !(window.matchMedia?.(reducedMotionQuery).matches ?? false);
};

/**
 * Ported from trafikportalen-ui. The `no-animations` class on <html> switches
 * off transitions, keyframes and Radix open/close animations through the rules
 * in main.css. Toast and `useAutoAnimateConditional` read the store directly,
 * because their motion doesn't come from CSS the class can reach.
 */
const applyAnimationPreference = (enabled: boolean) => {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('no-animations', !enabled);
};

const getEnabledFromMode = (mode: AnimationMode): boolean => {
  switch (mode) {
    case 'enabled':
      return true;
    case 'disabled':
      return false;
    default:
      return getSystemPreference();
  }
};

export const useAnimations = create<AnimationState>()(
  persist(
    (set, get) => {
      if (typeof window !== 'undefined') {
        window
          .matchMedia?.(reducedMotionQuery)
          .addEventListener('change', () => {
            if (get().mode !== 'system') return;
            const enabled = getSystemPreference();
            set({ enabled });
            applyAnimationPreference(enabled);
          });
      }

      return {
        mode: 'system',
        enabled: getSystemPreference(),
        setMode: (mode) => {
          const enabled = getEnabledFromMode(mode);
          set({ mode, enabled });
          applyAnimationPreference(enabled);
        },
        toggleEnabled: () => {
          get().setMode(get().enabled ? 'disabled' : 'enabled');
        },
      };
    },
    {
      name: 'animations-storage',
      // `enabled` is derived; storing it would freeze a `system` choice to the
      // OS setting at the time it was saved.
      partialize: (state) => ({ mode: state.mode }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const enabled = getEnabledFromMode(state.mode);
        state.enabled = enabled;
        applyAnimationPreference(enabled);
      },
    },
  ),
);

// Applied on module load so the first paint already respects the preference.
if (typeof window !== 'undefined') {
  applyAnimationPreference(useAnimations.getState().enabled);
}
