import * as React from 'react';
import * as MenuPrimitive from '@radix-ui/react-dropdown-menu';
import { cn } from '@/helpers/classnames';

const Menu = MenuPrimitive.Root;
const MenuTrigger = MenuPrimitive.Trigger;
const MenuGroup = MenuPrimitive.Group;

export interface MenuContentProps extends React.ComponentPropsWithoutRef<
  typeof MenuPrimitive.Content
> {
  /**
   * Render in place instead of in a portal on <body>. A portalled menu only
   * follows the theme class when it is set on <html> or <body>.
   */
  disablePortal?: boolean;
}

const MenuContent = React.forwardRef<
  React.ComponentRef<typeof MenuPrimitive.Content>,
  MenuContentProps
>(
  (
    {
      className,
      sideOffset = 4,
      collisionPadding = 8,
      disablePortal = false,
      ...props
    },
    ref,
  ) => {
    const content = (
      <MenuPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        // Above the dialog overlay (z-50), so a menu opened from a dialog shows
        // on top of it.
        className={cn(
          'z-60 max-h-(--radix-dropdown-menu-content-available-height) min-w-48 overflow-y-auto rounded-md border border-background-300 bg-background-50 py-1 text-text-950 shadow-lg outline-hidden',
          className,
        )}
        {...props}
      />
    );

    if (disablePortal) {
      return content;
    }

    return <MenuPrimitive.Portal>{content}</MenuPrimitive.Portal>;
  },
);
MenuContent.displayName = MenuPrimitive.Content.displayName;

export interface MenuItemProps extends React.ComponentPropsWithoutRef<
  typeof MenuPrimitive.Item
> {
  /** Marks the item as the current choice, such as the active sort order. */
  selected?: boolean;
}

const MenuItem = React.forwardRef<
  React.ComponentRef<typeof MenuPrimitive.Item>,
  MenuItemProps
>(({ className, selected = false, ...props }, ref) => (
  <MenuPrimitive.Item
    ref={ref}
    aria-current={selected ? 'true' : undefined}
    className={cn(
      'flex cursor-pointer items-center gap-2 px-4 py-2 text-base outline-hidden select-none [&_svg]:size-5 [&_svg]:shrink-0',
      selected && 'bg-background-300 font-medium',
      'data-disabled:pointer-events-none data-disabled:text-text-500 data-highlighted:bg-background-200',
      className,
    )}
    {...props}
  />
));
MenuItem.displayName = MenuPrimitive.Item.displayName;

const MenuLabel = React.forwardRef<
  React.ComponentRef<typeof MenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof MenuPrimitive.Label>
>(({ className, ...props }, ref) => (
  <MenuPrimitive.Label
    ref={ref}
    className={cn('px-4 py-1.5 text-sm font-semibold text-text-700', className)}
    {...props}
  />
));
MenuLabel.displayName = MenuPrimitive.Label.displayName;

const MenuSeparator = React.forwardRef<
  React.ComponentRef<typeof MenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof MenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <MenuPrimitive.Separator
    ref={ref}
    className={cn('my-1 h-px bg-background-300', className)}
    {...props}
  />
));
MenuSeparator.displayName = MenuPrimitive.Separator.displayName;

export {
  Menu,
  MenuTrigger,
  MenuContent,
  MenuItem,
  MenuGroup,
  MenuLabel,
  MenuSeparator,
};
