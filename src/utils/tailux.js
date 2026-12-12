import { useId } from 'react';
export const COLORS = [
    'neutral',
    'primary',
    'secondary',
    'info',
    'success',
    'warning',
    'error'
];
const colorClassMap = {
    primary: 'this:primary',
    secondary: 'this:secondary',
    info: 'this:info',
    success: 'this:success',
    warning: 'this:warning',
    error: 'this:error'
};
export function setThisClass(color) {
    return colorClassMap[color];
}
const textColorBuckets = [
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
export function colorFromText(text) {
    if (!text)
        return 'primary';
    const charCode = text.toLowerCase().charCodeAt(0);
    return textColorBuckets[charCode % 10] ?? 'primary';
}
export function useTailuxId(explicitId, prefix = 'tailux') {
    const generated = useId();
    return explicitId || `${prefix}-${generated}`;
}
