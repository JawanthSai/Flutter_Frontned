import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { setThisClass, TailuxColor } from '../../utils/tailux';

const variants = {
  filled:
    'bg-this text-white hover:bg-this-darker focus:bg-this-darker active:bg-this-darker/90 disabled:bg-this-light dark:disabled:bg-this-darker',
  soft: 'text-this-darker bg-this-darker/[.08] hover:bg-this-darker/[.15] focus:bg-this-darker/[.15] active:focus:bg-this-darker/20 dark:bg-this-lighter/15 dark:text-this-lighter dark:hover:bg-this-lighter/25 dark:focus:bg-this-lighter/25 dark:active:bg-this-lighter/30',
  outlined:
    'text-this-darker border border-this-darker hover:bg-this-darker/[.05] focus:bg-this-darker/[.05] active:bg-this-darker/10 dark:border-this-lighter dark:text-this-lighter dark:hover:bg-this-lighter/[.08] dark:focus:bg-this-lighter/[.08]',
  flat: 'text-this-darker hover:bg-this-darker/[.08] focus:bg-this-darker/[.08] active:bg-this-darker/[.15] dark:text-this-lighter dark:hover:bg-this-lighter/10 dark:focus:bg-this-lighter/10'
};

const neutralVariants = {
  filled:
    'bg-gray-150 text-gray-900 hover:bg-gray-200 focus:bg-gray-200 active:bg-gray-200/80 dark:bg-surface-2 dark:text-dark-50 dark:hover:bg-surface-1 dark:focus:bg-surface-1',
  soft: 'bg-gray-150/30 text-gray-900 hover:bg-gray-200/[.15] dark:bg-dark-500/40 dark:text-dark-50 dark:hover:bg-dark-450/50',
  outlined:
    'border border-gray-300 hover:bg-gray-300/20 text-gray-900 dark:text-dark-50 dark:hover:bg-dark-300/20 dark:border-dark-450',
  flat: 'hover:bg-gray-300/20 text-gray-700 dark:text-dark-200 dark:hover:bg-dark-300/10'
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  color?: TailuxColor;
  variant?: 'filled' | 'outlined' | 'soft' | 'flat';
  isIcon?: boolean;
  isGlow?: boolean;
  unstyled?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      children,
      color = 'neutral',
      isIcon,
      variant = 'filled',
      unstyled,
      type = 'button',
      isGlow,
      disabled,
      ...rest
    },
    ref
  ) => {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        data-disabled={disabled}
        className={clsx(
          'btn-base',
          !unstyled
            ? [
                'btn',
                isIcon && 'shrink-0 p-0',
                color === 'neutral'
                  ? [
                      neutralVariants[variant],
                      isGlow &&
                        'shadow-lg shadow-gray-200/50 dark:shadow-dark-450/5'
                    ]
                  : [
                      setThisClass(color),
                      variants[variant],
                      isGlow &&
                        'shadow-soft shadow-this/50 dark:shadow-lg dark:shadow-this/40'
                    ]
              ]
            : color !== 'neutral' && setThisClass(color),
          className
        )}
        {...rest}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
