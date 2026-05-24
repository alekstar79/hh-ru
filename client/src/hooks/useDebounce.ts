import { useState, useEffect } from 'react';

/**
 * Хук для задержки обновления значения (debounce)
 * @param value Значение, которое нужно "придержать"
 * @param delay Задержка в миллисекундах
 * @returns Дебаунснутое значение
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
