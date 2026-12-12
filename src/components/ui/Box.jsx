import React, { forwardRef } from 'react';
import clsx from 'clsx';
export const Box = forwardRef(({ component: Component = 'div', className, ...rest }, ref) => {
    return (<Component ref={ref} className={clsx('relative break-words print:border', className)} {...rest}/>);
});
Box.displayName = 'Box';
