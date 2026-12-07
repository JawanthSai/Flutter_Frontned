import { useId } from 'react';

export const COLORS = [
  'neutral',
  'primary',
  'secondary',
  'info',
  'success',
  'warning',
  'error'
] as const;

export type TailuxColor = (typeof COLORS)[number];

const colorClassMap: Record<Exclude<TailuxColor, 'neutral'>, string> = {
  primary: 'this:primary',
  secondary: 'this:secondary',
  info: 'this:info',
  success: 'this:success',
  warning: 'this:warning',
  error: 'this:error'
};

export function setThisClass(color: Exclude<TailuxColor, 'neutral'>): string {
  return colorClassMap[color];
}

const textColorBuckets: TailuxColor[] = [
  'neutral',
  'primary',
  'secondary',
  'info',
  'success',
  'warning',
  'error',
  'secondary',
  'primary',
  'info'
];

export function colorFromText(text: string): TailuxColor {
  if (!text) return 'primary';
  const charCode = text.toLowerCase().charCodeAt(0);
  return textColorBuckets[charCode % 10] ?? 'primary';
}

export function useTailuxId(explicitId?: string, prefix = 'tailux'): string {
  const generated = useId();
  return explicitId || `${prefix}-${generated}`;
}
