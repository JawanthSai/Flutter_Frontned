import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { Box } from './Box';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  skin?: 'none' | 'bordered' | 'shadow' | 'glass';
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ skin = 'glass', children, className, ...rest }, ref) => {
    return (
      <Box
        ref={ref}
        className={clsx(
          'card rounded-xl',
          skin === 'bordered' &&
            'border border-gray-200 dark:border-dark-600 print:border-0',
          skin === 'shadow' &&
            'bg-white shadow-soft dark:bg-dark-700 dark:shadow-none print:shadow-none',
          skin === 'glass' &&
            'border border-dark-450/70 bg-dark-750/78 backdrop-blur-xl shadow-soft-dark',
          className
        )}
        {...rest}
      >
        {children}
      </Box>
    );
  }
);

Card.displayName = 'Card';
