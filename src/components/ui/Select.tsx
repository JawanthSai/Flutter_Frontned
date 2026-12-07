import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { ChevronDown } from 'lucide-react';
import { useTailuxId } from '../../utils/tailux';

export interface SelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'prefix'> {
  label?: React.ReactNode;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  description?: string;
  error?: string | boolean;
  unstyled?: boolean;
  data?: Array<string | SelectOption>;
  rootClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      prefix,
      suffix = <ChevronDown className="size-4" />,
      description,
      className,
      rootClassName,
      error,
      unstyled,
      disabled,
      id,
      data = [],
      children,
      ...rest
    },
    ref
  ) => {
    const inputId = useTailuxId(id, 'select');

    const affixClass = clsx(
      'pointer-events-none absolute top-0 flex h-full w-9 items-center justify-center transition-colors',
      error
        ? 'text-error dark:text-error-light'
        : 'text-gray-400 peer-focus:text-primary-600 dark:text-dark-300 dark:peer-focus:text-primary-400'
    );

    return (
      <div className={clsx('input-root', rootClassName)}>
        {label && (
          <label htmlFor={inputId} className="input-label">
            <span className="input-label text-xs font-semibold text-dark-100">
              {label}
            </span>
          </label>
        )}

        <div className={clsx('input-wrapper relative', label && 'mt-1.5')}>
          <select
            ref={ref}
            id={inputId}
            disabled={disabled}
            data-disabled={disabled}
            className={clsx(
              'form-select-base',
              !unstyled && [
                'form-select',
                suffix && 'pr-9',
                prefix && 'pl-9',
                error
                  ? 'border-error dark:border-error-lighter'
                  : disabled
                    ? 'cursor-not-allowed border-gray-300 bg-gray-150 opacity-60 dark:border-dark-500 dark:bg-dark-600'
                    : 'peer border-gray-300 hover:border-gray-400 focus:border-primary-600 dark:border-dark-450 dark:bg-dark-800/80 dark:hover:border-dark-400 dark:focus:border-primary-400'
              ],
              className
            )}
            {...rest}
          >
            {children ||
              data.map((item) => {
                const formatted =
                  typeof item === 'string'
                    ? { label: item, value: item }
                    : item;
                return (
                  <option
                    key={formatted.value}
                    value={formatted.value}
                    disabled={formatted.disabled}
                  >
                    {formatted.label}
                  </option>
                );
              })}
          </select>

          {!unstyled && prefix && (
            <div className={clsx('prefix left-0', affixClass)}>{prefix}</div>
          )}
          {!unstyled && (
            <div className={clsx('suffix right-0', affixClass)}>{suffix}</div>
          )}
        </div>

        {error && typeof error === 'string' && (
          <span className="mt-1 text-xs text-error-light">{error}</span>
        )}
        {description && (
          <span className="input-description mt-1 text-xs text-gray-400 dark:text-dark-300">
            {description}
          </span>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
