import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { setThisClass } from '../../utils/tailux';
export const Progress = forwardRef(({ children, value = 0, showRail = true, isActive = false, color = 'primary', variant = 'soft', className, style, ...rest }, ref) => {
    return (<div className={clsx('progress-rail', showRail &&
            (color === 'neutral' || variant !== 'soft'
                ? 'bg-gray-150 dark:bg-dark-500'
                : [setThisClass(color), 'bg-this/[.15] dark:bg-this-light/25']), className)}>
        <div ref={ref} className={clsx('progress relative flex items-center justify-end rounded-full leading-none transition-[width] ease-out', color === 'neutral'
            ? 'bg-gray-500 dark:bg-dark-400'
            : [setThisClass(color), 'bg-this dark:bg-this-light'], isActive && 'is-active')} style={{ width: `${Math.min(100, Math.max(0, value))}%`, ...style }} {...rest}>
          {children}
        </div>
      </div>);
});
Progress.displayName = 'Progress';
