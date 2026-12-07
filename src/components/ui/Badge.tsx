import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { setThisClass, TailuxColor } from '../../utils/tailux';

const variants = {
  filled: 'text-white bg-this',
  outlined:
    'border border-this/30 text-this dark:border-this-lighter/35 dark:text-this-lighter',
  soft: 'text-this-darker bg-this-darker/[0.07] dark:text-this-lighter dark:bg-this-lighter/15'
};

const neutralVariants = {
  filled: 'bg-gray-200 text-gray-900 dark:bg-surface-2 dark:text-dark-50',
  outlined:
    'border border-gray-300 text-gray-900 dark:border-dark-450 dark:text-dark-100',
  soft: 'bg-gray-200/30 text-gray-900 dark:bg-dark-500/50 dark:text-dark-100'
};

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'filled' | 'outlined' | 'soft';
  color?: TailuxColor;
  isGlow?: boolean;
  unstyled?: boolean;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  (
    {
      className,
      unstyled,
      variant = 'soft',
      color = 'neutral',
      isGlow,
      children,
      ...rest
    },
    ref
  ) => {
    return (
      <span
        ref={ref}
        className={clsx(
          'badge-base',
          !unstyled
            ? [
                'badge',
                color === 'neutral'
                  ? [
                      neutralVariants[variant],
                      isGlow &&
                        'shadow-lg shadow-gray-200/50 dark:shadow-dark-450/50'
                    ]
                  : [
                      setThisClass(color),
                      variants[variant],
                      isGlow &&
                        'shadow-lg shadow-this/50 dark:shadow-this-light/40'
                    ]
              ]
            : color !== 'neutral' && setThisClass(color),
          className
        )}
        {...rest}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';
