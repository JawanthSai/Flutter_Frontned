import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { useTailuxId } from '../../utils/tailux';

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: React.ReactNode;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
  description?: string;
  error?: string | boolean;
  unstyled?: boolean;
  rootClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      prefix,
      suffix,
      description,
      className,
      rootClassName,
      error,
      unstyled,
      disabled,
      type = 'text',
      id,
      ...rest
    },
    ref
  ) => {
    const inputId = useTailuxId(id, 'input');

    const affixClass = clsx(
      'absolute top-0 flex h-full w-9 items-center justify-center transition-colors',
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
          <input
            ref={ref}
            id={inputId}
            type={type}
            disabled={disabled}
            className={clsx(
              'form-input-base',
              suffix && 'pr-9',
              prefix && 'pl-9',
              !unstyled && [
                'form-input',
                error
                  ? 'border-error dark:border-error-lighter'
                  : disabled
                    ? 'cursor-not-allowed border-gray-300 bg-gray-150 opacity-60 dark:border-dark-500 dark:bg-dark-600'
                    : 'peer border-gray-300 hover:border-gray-400 focus:border-primary-600 dark:border-dark-450 dark:bg-dark-800/75 dark:hover:border-dark-400 dark:focus:border-primary-400'
              ],
              className
            )}
            {...rest}
          />
          {prefix && <div className={clsx('prefix left-0', affixClass)}>{prefix}</div>}
          {suffix && <div className={clsx('suffix right-0', affixClass)}>{suffix}</div>}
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

Input.displayName = 'Input';
