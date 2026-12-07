import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { setThisClass, TailuxColor } from '../../utils/tailux';

const disabledClass =
  'before:[mask-image:var(--tw-thumb)] before:bg-gray-400 border-gray-150 bg-gray-150 pointer-events-none select-none opacity-70 dark:bg-dark-450 dark:border-dark-450 dark:before:bg-dark-800 dark:opacity-60';

const variants = {
  basic:
    'border-gray-400/70 bg-origin-border before:bg-center before:bg-no-repeat before:[background-size:100%_100%] before:[background-image:var(--tw-thumb)] checked:border-this checked:bg-this hover:border-this focus:border-this dark:border-dark-400 dark:checked:border-this-light dark:checked:bg-this-light dark:hover:border-this-light dark:focus:border-this-light',
  outlined:
    'border-gray-400/70 before:bg-this before:[mask-image:var(--tw-thumb)] checked:border-this hover:border-this focus:border-this dark:border-dark-400 dark:hover:border-this-light dark:focus:border-this-light dark:before:bg-this-light dark:checked:border-this-light'
};

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  variant?: 'outlined' | 'basic';
  color?: Exclude<TailuxColor, 'neutral'>;
  label?: React.ReactNode;
  unstyled?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      variant = 'basic',
      unstyled,
      color = 'primary',
      className,
      label,
      disabled,
      ...rest
    },
    ref
  ) => {
    const box = (
      <input
        ref={ref}
        type="checkbox"
        disabled={disabled}
        className={clsx(
          'form-checkbox',
          !unstyled && [
            setThisClass(color),
            disabled ? disabledClass : variants[variant]
          ],
          className
        )}
        {...rest}
      />
    );

    if (!label) return box;

    return (
      <label className="input-label inline-flex cursor-pointer items-center gap-2 text-xs text-dark-200 select-none">
        {box}
        <span>{label}</span>
      </label>
    );
  }
);

Checkbox.displayName = 'Checkbox';
