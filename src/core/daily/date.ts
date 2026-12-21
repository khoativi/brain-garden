import { useEffect, useState } from 'preact/hooks';

export function localDateKey(date = new Date()): string {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function dateFromKey(key: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12);
  return localDateKey(date) === key ? date : null;
}

export function shiftDate(key: string, days: number): string {
  const date = dateFromKey(key);
  if (!date) throw new RangeError('Invalid local date');
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

export function useLocalDate() {
  const [today, setToday] = useState(() => localDateKey());
  useEffect(() => {
    const update = () => setToday(localDateKey());
    const interval = setInterval(update, 1000);
    window.addEventListener('focus', update);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', update);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  return today;
}
