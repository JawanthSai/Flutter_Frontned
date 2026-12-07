import React, { createContext, useContext } from 'react';
import clsx from 'clsx';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { setThisClass, TailuxColor } from '../../utils/tailux';

dayjs.extend(relativeTime);

interface TimelineContextValue {
  variant: 'filled' | 'outlined';
}

const TimelineContext = createContext<TimelineContextValue>({
  variant: 'filled'
});

export interface TimelineProps extends React.HTMLAttributes<HTMLDivElement> {
  pointSize?: string;
  lineWidth?: string;
  variant?: 'filled' | 'outlined';
  lineSpace?: string;
}

export const Timeline: React.FC<TimelineProps> = ({
  className,
  pointSize = '0.75rem',
  lineWidth = '1px',
  variant = 'filled',
  lineSpace,
  style,
  children,
  ...rest
}) => {
  return (
    <TimelineContext.Provider value={{ variant }}>
      <div
        className={clsx(
          'timeline flex flex-col',
          lineSpace && 'line-space',
          className
        )}
        style={
          {
            '--timeline-point-size': pointSize,
            '--timeline-line-width': lineWidth,
            '--timeline-line-space': lineSpace,
            ...style
          } as React.CSSProperties
        }
        {...rest}
      >
        {children}
      </div>
    </TimelineContext.Provider>
  );
};

const variants = {
  filled: 'bg-this dark:bg-this-light',
  outlined: 'border-2 border-this dark:border-this-light'
};

const neutralVariant = {
  filled: 'bg-gray-300 dark:bg-dark-400',
  outlined: 'border-2 border-gray-300 dark:border-dark-400'
};

export interface TimelineItemProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title?: React.ReactNode;
  time?: string | number;
  point?: React.ReactNode;
  color?: TailuxColor;
  variant?: 'filled' | 'outlined';
  isPing?: boolean;
}

export const TimelineItem: React.FC<TimelineItemProps> = ({
  children,
  title,
  time,
  point,
  color = 'neutral',
  variant,
  className,
  isPing,
  ...rest
}) => {
  const ctx = useContext(TimelineContext);
  const mergedVariant = variant || ctx.variant;

  const parsedTime =
    time && dayjs(time).isValid() ? dayjs(time).fromNow() : time;

  const pointNode = (
    <div
      className={clsx(
        'timeline-item-point relative flex shrink-0 items-center justify-center rounded-full',
        color === 'neutral'
          ? neutralVariant[mergedVariant]
          : [setThisClass(color), variants[mergedVariant]]
      )}
    >
      {isPing && (
        <span className="inline-flex h-full w-full animate-ping rounded-full bg-inherit opacity-80" />
      )}
    </div>
  );

  return (
    <div className={clsx('timeline-item', className)} {...rest}>
      {point || pointNode}
      <div className="timeline-item-content-wrappper">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
          <h4 className="font-semibold leading-none text-dark-50">{title}</h4>
          {parsedTime && (
            <span className="text-xs text-dark-300">
              {parsedTime}
              {typeof time === 'string' && parsedTime !== time ? ` · ${time}` : ''}
            </span>
          )}
        </div>
        <div className="timeline-item-content py-1 text-sm text-dark-100">
          {children}
        </div>
      </div>
    </div>
  );
};
