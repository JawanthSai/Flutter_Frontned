import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { Box } from './Box';

export const Card = forwardRef(({ skin = 'bordered', children, className, ...rest }, ref) => {
  return (
    <Box
      ref={ref}
      className={clsx(
        'card rounded-xl bg-white dark:bg-[#0f1729]/82 dark:backdrop-blur-xl',
        skin === 'bordered' &&
          'border border-slate-200/90 shadow-soft dark:border-slate-700/75 dark:shadow-soft-dark',
        skin === 'shadow' &&
          'border border-slate-100 shadow-md dark:border-slate-700/75 dark:shadow-soft-dark',
        skin === 'glass' &&
          'border border-slate-200/90 bg-white/95 shadow-soft backdrop-blur-md dark:border-slate-700/75 dark:bg-[#0f1729]/82',
        className
      )}
      {...rest}
    >
      {children}
    </Box>
  );
});

Card.displayName = 'Card';
