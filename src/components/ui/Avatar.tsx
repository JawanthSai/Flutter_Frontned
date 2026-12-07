import React, { forwardRef } from 'react';
import clsx from 'clsx';
import {
  colorFromText,
  setThisClass,
  TailuxColor
} from '../../utils/tailux';

const variants = {
  filled: 'bg-this text-white',
  soft: 'text-this-darker bg-this-darker/10 dark:text-this-lighter dark:bg-this-lighter/15'
};

const neutralVariants = {
  filled: 'bg-gray-200 text-gray-700 dark:bg-surface-2 dark:text-dark-100',
  soft: 'bg-gray-200/30 text-gray-700 dark:bg-surface-2/40 dark:text-dark-100'
};

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  name?: string;
  initialColor?: TailuxColor | 'auto';
  initialVariant?: 'filled' | 'soft';
  size?: number;
  indicator?: React.ReactNode;
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(
  (
    {
      src,
      alt,
      name,
      initialColor = 'auto',
      initialVariant = 'filled',
      className,
      children,
      size = 12,
      style,
      indicator,
      ...rest
    },
    ref
  ) => {
    let resolvedColor: TailuxColor =
      initialColor === 'auto' ? 'primary' : initialColor;
    let chars = '';

    if (name) {
      chars = (name.match(/\b(\w)/g) || [name[0] || 'U']).slice(0, 2).join('');
      if (initialColor === 'auto') {
        resolvedColor = colorFromText(chars);
      }
    }

    return (
      <div
        ref={ref}
        className={clsx('avatar relative inline-flex shrink-0', className)}
        style={{ height: `${size / 4}rem`, width: `${size / 4}rem`, ...style }}
        {...rest}
      >
        {src ? (
          <img
            src={src}
            alt={alt || name || 'avatar'}
            className="avatar-image avatar-display relative h-full w-full"
          />
        ) : (
          <div
            className={clsx(
              'avatar-initial avatar-display flex h-full w-full select-none items-center justify-center font-semibold uppercase',
              resolvedColor !== 'neutral'
                ? [setThisClass(resolvedColor), variants[initialVariant]]
                : neutralVariants[initialVariant]
            )}
          >
            {name ? chars : children}
          </div>
        )}
        {indicator}
      </div>
    );
  }
);

Avatar.displayName = 'Avatar';
