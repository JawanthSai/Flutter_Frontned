import React, { forwardRef } from 'react';
import clsx from 'clsx';
import { ChevronDown } from 'lucide-react';
import { useTailuxId } from '../../utils/tailux';
export const Select = forwardRef(({ label, prefix, suffix = <ChevronDown className="size-4"/>, description, className, rootClassName, error, unstyled, disabled, id, data = [], children, ...rest }, ref) => {
    const inputId = useTailuxId(id, 'select');
    const affixClass = clsx('pointer-events-none absolute top-0 flex h-full w-9 items-center justify-center transition-colors', error
        ? 'text-error dark:text-error-light'
        : 'text-gray-400 peer-focus:text-primary-600 dark:text-dark-300 dark:peer-focus:text-primary-400');
    return (<div className={clsx('input-root', rootClassName)}>
        {label && (<label htmlFor={inputId} className="input-label">
            <span className="input-label text-xs font-semibold text-slate-700 dark:text-slate-200">
              {label}
            </span>
          </label>)}

        <div className={clsx('input-wrapper relative', label && 'mt-1.5')}>
          <select ref={ref} id={inputId} disabled={disabled} data-disabled={disabled} className={clsx('form-select-base', !unstyled && [
            'form-select',
            suffix && 'pr-9',
            prefix && 'pl-9',
            error
                ? 'border-red-500'
                : disabled
                    ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400'
                    : 'peer border-slate-300 bg-white text-slate-900 hover:border-slate-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-500/15 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-100 dark:hover:border-slate-500 dark:focus:border-blue-400'
        ], className)} {...rest}>
            {children ||
            data.map((item) => {
                const formatted = typeof item === 'string'
                    ? { label: item, value: item }
                    : item;
                return (<option key={formatted.value} value={formatted.value} disabled={formatted.disabled}>
                    {formatted.label}
                  </option>);
            })}
          </select>

          {!unstyled && prefix && (<div className={clsx('prefix left-0', affixClass)}>{prefix}</div>)}
          {!unstyled && (<div className={clsx('suffix right-0', affixClass)}>{suffix}</div>)}
        </div>

        {error && typeof error === 'string' && (<span className="mt-1 text-xs text-error-light">{error}</span>)}
        {description && (<span className="input-description mt-1 text-xs text-gray-400 dark:text-dark-300">
            {description}
          </span>)}
      </div>);
});
Select.displayName = 'Select';
