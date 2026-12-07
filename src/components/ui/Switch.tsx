import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { setThisClass, TailuxColor } from '../../utils/tailux';

const disabledClass =
  'before:bg-gray-400 bg-gray-150 border border-gray-200 pointer-events-none select-none opacity-70 dark:bg-dark-450 dark:border-dark-450 dark:before:bg-dark-800 dark:opacity-60';

const variants = {
  basic:
    'bg-gray-300 before:bg-gray-50 checked:bg-this checked:before:bg-white dark:bg-surface-1 dark:before:bg-dark-50 dark:checked:bg-this-light dark:checked:before:bg-white focus-visible:ring-3 focus-visible:ring-this/50 dark:focus-visible:ring-this-light/50',
  outlined:
    'is-outline border-gray-400/70 border before:bg-gray-300 checked:border-this checked:before:bg-this dark:border-dark-400 dark:before:bg-dark-300 dark:checked:border-this-light dark:checked:before:bg-this-light focus-visible:ring-3 focus-visible:ring-this/50 dark:focus-visible:ring-this-light/50'
};

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  variant?: 'outlined' | 'basic';
  color?: Exclude<TailuxColor, 'neutral'>;
  label?: React.ReactNode;
  unstyled?: boolean;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      variant = 'basic',
      unstyled,
      color = 'primary',
      className,
      label,
      role = 'switch',
      disabled,
      ...rest
    },
    ref
  ) => {
    const inputEl = (
      <input
        ref={ref}
        type="checkbox"
        role={role}
        disabled={disabled}
        className={clsx(
          'form-switch',
          !unstyled && [
            setThisClass(color),
            disabled ? disabledClass : variants[variant]
          ],
          className
        )}
        {...rest}
      />
    );

    if (!label) return inputEl;

    return (
      <label className="input-label inline-flex cursor-pointer items-center gap-2.5 text-sm text-dark-100">
        {inputEl}
        <span className="label select-none">{label}</span>
      </label>
    );
  }
);

Switch.displayName = 'Switch';
