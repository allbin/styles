import * as React from 'react';
import Button, { type ButtonProps } from './Button';

export interface IconButtonProps extends Omit<
  ButtonProps,
  'icon' | 'startIcon' | 'endIcon' | 'children' | 'aria-label'
> {
  icon: React.ReactNode;
  /** The button has no visible text, so it needs an accessible name. */
  'aria-label': string;
}

const IconButton = React.forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  IconButtonProps
>(({ icon, loading = false, round = false, ...props }, ref) => {
  return (
    <Button ref={ref} {...props} icon round={round} loading={loading}>
      {/* Button renders the spinner in place of the icon while loading. */}
      {!loading && icon}
    </Button>
  );
});

IconButton.displayName = 'IconButton';
export default IconButton;
