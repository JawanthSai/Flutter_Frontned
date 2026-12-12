import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { useTailuxId } from '../../utils/tailux';
export const Input = forwardRef(({ label, prefix, suffix, description, className, rootClassName, error, unstyled, disabled, type = 'text', id, ...rest }, ref) => {
    const inputId = useTailuxId(id, 'input');
    const affixClass = clsx('absolute top-0 flex h-full w-9 items-center justify-center transition-colors', error
        ? 'text-error dark:text-error-light'
        : 'text-gray-400 peer-focus:text-primary-600 dark:text-dark-300 dark:peer-focus:text-primary-400');
    return (<div className={clsx('input-root', rootClassName)}>
        {label && (<label htmlFor={inputId} className="input-label">
            <span className="input-label text-xs font-semibold text-slate-700 dark:text-slate-200">
              {label}
            </span>
          </label>)}

        <div className={clsx('input-wrapper relative', label && 'mt-1.5')}>
          <input ref={ref} id={inputId} type={type} disabled={disabled} className={clsx('form-input-base', suffix && 'pr-9', prefix && 'pl-9', !unstyled && [
            'form-input',
            error
                ? 'border-red-500 focus:border-red-600'
                : disabled
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400'
                    : 'peer border-slate-300 bg-white text-slate-900 hover:border-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100 dark:hover:border-slate-500 dark:focus:border-blue-400'
        ], className)} {...rest}/>
          {prefix && <div className={clsx('prefix left-0', affixClass)}>{prefix}</div>}
          {suffix && <div className={clsx('suffix right-0', affixClass)}>{suffix}</div>}
        </div>

        {error && typeof error === 'string' && (<span className="mt-1 text-xs text-error-light">{error}</span>)}
        {description && (<span className="input-description mt-1 text-xs text-gray-400 dark:text-dark-300">
            {description}
          </span>)}
      </div>);
});
Input.displayName = 'Input';
