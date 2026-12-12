import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { useTailuxId } from '../../utils/tailux';
export const Textarea = forwardRef(({ label, description, className, rootClassName, error, unstyled, disabled, id, ...rest }, ref) => {
    const inputId = useTailuxId(id, 'textarea');
    return (<div className={clsx('input-root', rootClassName)}>
        {label && (<label htmlFor={inputId} className="input-label">
            <span className="input-label text-xs font-semibold text-slate-700 dark:text-slate-200">
              {label}
            </span>
          </label>)}

        <div className={clsx('input-wrapper relative', label && 'mt-1.5')}>
          <textarea ref={ref} id={inputId} disabled={disabled} className={clsx('form-textarea-base', !unstyled && [
            'form-textarea',
            error
                ? 'border-red-500'
                : disabled
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400'
                    : 'peer border-slate-300 bg-white text-slate-900 hover:border-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100 dark:hover:border-slate-500 dark:focus:border-blue-400'
        ], className)} {...rest}/>
        </div>

        {error && typeof error === 'string' && (<span className="mt-1 text-xs text-error-light">{error}</span>)}
        {description && (<span className="input-description mt-1 text-xs text-gray-400 dark:text-dark-300">
            {description}
          </span>)}
      </div>);
});
Textarea.displayName = 'Textarea';
