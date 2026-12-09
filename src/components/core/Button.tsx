import * as React from 'react';
import { Slot, Slottable } from '@radix-ui/react-slot';
import { cn } from '@/helpers/classnames';
import {
  buttonVariants,
  type ButtonVariantProps,
} from '@/components/core/ButtonVariants';
import { Spinner } from '@/components/core/Spinner';
import { Tooltip } from 'react-tooltip';
import { Link, type LinkProps } from '@tanstack/react-router';

export interface ButtonProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'>,
    ButtonVariantProps {
  asChild?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
  round?: boolean;
  icon?: boolean;
  loading?: boolean;
  toolTip?: string;
  id?: string;
  href?: string;
  target?: string;
  rel?: string;
  to?: LinkProps['to'];
  params?: LinkProps['params'];
  search?: LinkProps['search'];
}

const Button = React.forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ButtonProps
>(
  (
    {
      className,
      variant,
      size = 'md',
      color,
      icon = false,
      startIcon,
      endIcon,
      type: typeProp,
      loading = false,
      round = false,
      asChild = false,
      toolTip,
      id,
      href,
      to,
      params,
      search,
      target,
      rel,
      children,
      ...props
    },
    ref,
  ) => {
    const isDisabled = loading || !!props.disabled;
    const type = typeProp ?? 'button';

    const buttonClassNames = cn(
      buttonVariants({
        variant,
        size,
        color,
        className,
        icon,
        round,
        hasStartEndIcon: !!startIcon || !!endIcon,
        hasColor: !!color,
      }),
    );
    // Links and anchors cannot use the `disabled:` variants.
    const linkClassNames = cn(
      buttonClassNames,
      isDisabled && 'pointer-events-none cursor-default opacity-50',
    );

    // Set before the caller's props, so the caller can override them.
    const defaultProps = {
      id,
      'data-tooltip-id': id,
      'data-tooltip-content': toolTip,
    };
    // Set after the caller's props on purpose: a caller passing
    // `disabled={false}` must not re-enable a button that is still loading.
    const stateProps = {
      'aria-busy': loading ? true : props['aria-busy'],
      'aria-disabled': isDisabled ? true : props['aria-disabled'],
    };
    const defaultRel =
      rel ?? (target === '_blank' ? 'noopener noreferrer' : undefined);

    const tooltip = id ? (
      <Tooltip id={id} delayShow={300} delayHide={1} />
    ) : null;
    const spinner = loading ? (
      <Spinner style={{ color: 'unset' }} className="size-5" />
    ) : null;

    if (to && !asChild) {
      const { onClick, ...linkProps } =
        props as React.AnchorHTMLAttributes<HTMLAnchorElement> & {
          disabled?: boolean;
        };
      return (
        <Link
          {...defaultProps}
          {...linkProps}
          ref={ref as React.Ref<HTMLAnchorElement>}
          to={to}
          params={params}
          search={search}
          target={target}
          rel={defaultRel}
          className={linkClassNames}
          // Link drops href and won't navigate while disabled.
          disabled={isDisabled}
          onClick={
            isDisabled
              ? (e: React.MouseEvent<HTMLAnchorElement>) => e.preventDefault()
              : onClick
          }
          {...stateProps}
        >
          {tooltip}
          {spinner}
          {!loading && startIcon}
          {children}
          {!loading && endIcon}
        </Link>
      );
    }

    if (href && !asChild) {
      // `disabled` is not an anchor attribute: a disabled anchor drops its
      // href, leaves the tab order and swallows clicks instead. The props are
      // typed for a button, so they are retyped for the anchor.
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { disabled, onClick, ...anchorProps } =
        props as React.AnchorHTMLAttributes<HTMLAnchorElement> & {
          disabled?: boolean;
        };
      return (
        <a
          {...defaultProps}
          {...anchorProps}
          ref={ref as React.Ref<HTMLAnchorElement>}
          className={linkClassNames}
          href={isDisabled ? undefined : href}
          target={target}
          rel={defaultRel}
          // Without an href an anchor loses its link role.
          role={isDisabled ? 'link' : anchorProps.role}
          tabIndex={isDisabled ? -1 : anchorProps.tabIndex}
          onClick={(e) => {
            if (isDisabled) {
              e.preventDefault();
              return;
            }
            onClick?.(e);
          }}
          {...stateProps}
        >
          {tooltip}
          {spinner}
          {!loading && startIcon}
          {children}
          {!loading && endIcon}
        </a>
      );
    }

    if (asChild) {
      // A slotted <button> defaults to type="button" like a plain Button, so
      // it doesn't submit an enclosing form; other elements (an <a>, a router
      // Link) only get a type the caller passed explicitly.
      const slotType =
        typeProp ??
        (React.isValidElement(children) && children.type === 'button'
          ? 'button'
          : undefined);
      // Slottable marks the caller's element, so the props are merged onto it
      // and the icons and spinner are rendered inside it.
      return (
        <Slot
          {...defaultProps}
          {...(href ? { href, target, rel: defaultRel } : {})}
          {...props}
          ref={ref}
          className={buttonClassNames}
          {...stateProps}
          {...(isDisabled ? { disabled: true } : {})}
          {...(slotType ? { type: slotType } : {})}
        >
          {tooltip}
          {spinner}
          {!loading && startIcon}
          <Slottable>{children}</Slottable>
          {!loading && endIcon}
        </Slot>
      );
    }

    return (
      <button
        {...defaultProps}
        {...props}
        ref={ref as React.Ref<HTMLButtonElement>}
        className={buttonClassNames}
        type={type}
        {...stateProps}
        disabled={isDisabled}
      >
        {tooltip}
        {spinner}
        {!loading && startIcon}
        {children}
        {!loading && endIcon}
      </button>
    );
  },
);

Button.displayName = 'Button';
export default Button;
