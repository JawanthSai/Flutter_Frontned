import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { useTailuxId } from '../../utils/tailux';

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  error?: string | boolean;
  unstyled?: boolean;
  rootClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      description,
      className,
      rootClassName,
      error,
      unstyled,
      disabled,
      id,
      ...rest
    },
    ref
  ) => {
    const inputId = useTailuxId(id, 'textarea');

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
          <textarea
            ref={ref}
            id={inputId}
            disabled={disabled}
            className={clsx(
              'form-textarea-base',
              !unstyled && [
                'form-textarea',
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

Textarea.displayName = 'Textarea';
