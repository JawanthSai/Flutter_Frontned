import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { Box } from './Box';

export const Card = forwardRef(({ skin = 'bordered', children, className, ...rest }, ref) => {
  return (
    <Box
      ref={ref}
      className={clsx(
        'card rounded-xl bg-white/95 backdrop-blur-xs',
        skin === 'bordered' && 'border border-slate-200/90 shadow-soft',
        skin === 'shadow' && 'border border-slate-100 shadow-md',
        skin === 'glass' && 'border border-slate-200/90 bg-white/95 shadow-soft backdrop-blur-md',
        className
      )}
      {...rest}
    >
      {children}
    </Box>
  );
});

Card.displayName = 'Card';
