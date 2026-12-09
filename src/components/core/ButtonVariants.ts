import { cva, type VariantProps } from 'class-variance-authority';

/**
 * The button look, shared by Button and IconButton and usable on elements that
 * are not Buttons (e.g. a link or a calendar cell styled as a button). Kept out
 * of Button.tsx so that file exports only components (react-refresh).
 */
export const buttonVariants = cva(
  [
    'flex',
    'font-medium',
    'items-center',
    'justify-center',
    'gap-2',
    'border',
    'w-max',
    'text-text-950',
    'border-background-400',
    'transition-colors',
    'rounded-md',
    'disabled:active:opacity-100',
    'disabled:pointer-events-none',
    'active:opacity-80',
    'hover:bg-background-300',
    'focus:outline-hidden',
    'focus-visible:outline-hidden',
    'focus-visible:ring-2',
    'focus-visible:ring-inset',
    'focus-visible:ring-primary-600',
    'focus-visible:shadow-[0_0_0_3px_inset_white]',
    'h-min',
  ],
  {
    variants: {
      variant: {
        filled: ['text-contrast-primary', 'border-primary-500'],
        outline: ['disabled:border-background-200', 'disabled:text-text-700'],
        ghost: [
          'border-transparent',
          'bg-transparent',
          'hover:bg-background-300',
          'disabled:text-text-400',
        ],
      },
      size: {
        sm: ['px-3', 'py-0', 'text-base'],
        md: ['px-4', 'py-1', 'text-base'],
        lg: ['px-5', 'py-2', 'text-lg'],
        xl: ['px-6', 'py-3', 'text-xl'],
      },
      color: {
        base: [],
        // -100 rather than -200 so the outline label (-700) keeps 4.5:1 on
        // hover in every theme.
        red: ['border-red-600', 'hover:bg-red-100'],
        green: ['border-green-600', 'hover:bg-green-100'],
        blue: ['border-blue-600', 'hover:bg-blue-100'],
        yellow: ['border-yellow-600', 'hover:bg-yellow-100'],
      },
      icon: {
        true: ['aspect-square'],
        false: [],
      },
      round: {
        true: ['rounded-full'],
        false: [],
      },
      hasStartEndIcon: {
        true: [],
        false: [],
      },
      hasColor: {
        true: [],
        false: [],
      },
    },
    compoundVariants: [
      {
        color: 'base',
        variant: 'filled',
        class: [
          'bg-primary-500',
          'text-contrast-primary',
          'hover:bg-primary-400',
          'hover:border-primary-400',
          'disabled:bg-background-500',
          'disabled:text-text-700',
          // Transparent, not none: removing the border shrinks the button.
          'disabled:border-transparent',
        ],
      },
      {
        color: 'red',
        variant: 'outline',
        class: ['border-red-600', 'text-red-700', 'focus-visible:bg-red-100'],
      },
      {
        color: 'red',
        variant: 'filled',
        class: [
          'bg-red-600',
          'border-red-600',
          'text-contrast-red',
          'hover:bg-red-700',
          'hover:border-red-700',
          'disabled:bg-red-800/60',
          'disabled:text-red-900',
          'disabled:border-transparent',
        ],
      },
      {
        color: 'red',
        variant: 'ghost',
        class: ['border-transparent', 'focus-visible:bg-red-100'],
      },
      {
        color: 'green',
        variant: 'outline',
        class: [
          'border-green-600',
          'text-green-700',
          'focus-visible:bg-green-100',
        ],
      },
      {
        color: 'green',
        variant: 'filled',
        class: [
          'bg-green-600',
          'border-green-600',
          'text-contrast-green',
          'hover:bg-green-500',
          'hover:border-green-500',
          'disabled:bg-green-800/60',
          'disabled:text-green-700',
          'disabled:border-transparent',
        ],
      },
      {
        color: 'green',
        variant: 'ghost',
        class: ['border-transparent', 'focus-visible:bg-green-100'],
      },
      {
        color: 'blue',
        variant: 'outline',
        class: [
          'border-blue-600',
          'text-blue-700',
          'focus-visible:bg-blue-100',
        ],
      },
      {
        color: 'blue',
        variant: 'filled',
        class: [
          'bg-blue-600',
          'border-blue-600',
          'text-contrast-blue',
          'hover:bg-blue-700',
          'hover:border-blue-700',
          'disabled:bg-blue-800/60',
          'disabled:text-blue-700',
          'disabled:border-transparent',
        ],
      },
      {
        color: 'blue',
        variant: 'ghost',
        class: ['border-transparent', 'focus-visible:bg-blue-100'],
      },
      {
        color: 'yellow',
        variant: 'outline',
        class: [
          'border-yellow-600',
          'text-yellow-700',
          'focus-visible:bg-yellow-100',
        ],
      },
      {
        color: 'yellow',
        variant: 'filled',
        class: [
          'bg-yellow-500',
          'border-yellow-500',
          'text-contrast-yellow',
          'hover:bg-yellow-400',
          'hover:border-yellow-400',
          'disabled:bg-yellow-800/60',
          'disabled:text-yellow-700',
          'disabled:border-transparent',
        ],
      },
      {
        color: 'yellow',
        variant: 'ghost',
        class: ['border-transparent', 'focus-visible:bg-yellow-100'],
      },
      {
        size: 'sm',
        hasStartEndIcon: true,
        class: ['[&>svg]:size-4', '[&>svg]:shrink-0'],
      },
      {
        size: 'md',
        hasStartEndIcon: true,
        class: ['[&>svg]:size-5', '[&>svg]:shrink-0'],
      },
      {
        size: 'lg',
        hasStartEndIcon: true,
        class: ['[&>svg]:size-6', '[&>svg]:shrink-0'],
      },
      {
        size: 'xl',
        hasStartEndIcon: true,
        class: ['[&>svg]:size-7', '[&>svg]:shrink-0'],
      },
      {
        size: 'sm',
        icon: true,
        class: ['p-1', '[&>*:first-child]:size-4'],
      },
      {
        size: 'md',
        icon: true,
        class: ['p-1.5', '[&>*:first-child]:size-5'],
      },
      {
        size: 'lg',
        icon: true,
        class: ['p-2', '[&>*:first-child]:size-7'],
      },
      {
        size: 'xl',
        icon: true,
        class: ['p-2.5', '[&>*:first-child]:size-8'],
      },
    ],
    defaultVariants: {
      variant: 'outline',
      size: 'md',
      color: 'base',
      round: false,
      icon: false,
      hasStartEndIcon: false,
    },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
