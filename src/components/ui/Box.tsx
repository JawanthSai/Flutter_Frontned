import React, { forwardRef } from 'react';
import clsx from 'clsx';

export interface BoxProps extends React.HTMLAttributes<HTMLDivElement> {
  component?: React.ElementType;
}

export const Box = forwardRef<HTMLDivElement, BoxProps>(
  ({ component: Component = 'div', className, ...rest }, ref) => {
    return (
      <Component
        ref={ref}
        className={clsx('relative break-words print:border', className)}
        {...rest}
      />
    );
  }
);

Box.displayName = 'Box';
