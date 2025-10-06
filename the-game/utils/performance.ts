// Performance utilities
import { useCallback, useMemo, useRef, useEffect } from 'react';
import { APP_CONFIG } from '@/config/appConfig';

// Debounce hook
export function useDebounce<T extends (...args: any[]) => any>(
  callback: T,
  delay: number = APP_CONFIG.PERFORMANCE.DEBOUNCE_DELAY
): T {
  const timeoutRef = useRef<NodeJS.Timeout>();

  return useCallback(
    ((...args: Parameters<T>) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => callback(...args), delay);
    }) as T,
    [callback, delay]
  );
}

// Throttle hook
export function useThrottle<T extends (...args: any[]) => any>(
  callback: T,
  delay: number = APP_CONFIG.PERFORMANCE.THROTTLE_DELAY
): T {
  const lastCallRef = useRef<number>(0);

  return useCallback(
    ((...args: Parameters<T>) => {
      const now = Date.now();
      if (now - lastCallRef.current >= delay) {
        lastCallRef.current = now;
        callback(...args);
      }
    }) as T,
    [callback, delay]
  );
}

// Memoized style object
export function useMemoizedStyle<T extends Record<string, any>>(
  styleFactory: () => T,
  deps: React.DependencyList
): T {
  return useMemo(styleFactory, deps);
}

// Animation frame hook
export function useAnimationFrame(callback: () => void, deps: React.DependencyList = []) {
  const requestRef = useRef<number>();
  const previousTimeRef = useRef<number>();

  const animate = useCallback((time: number) => {
    if (previousTimeRef.current !== undefined) {
      const deltaTime = time - previousTimeRef.current;
      callback();
    }
    previousTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  }, deps);

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, [animate]);
}

// Memory cleanup hook
export function useMemoryCleanup(cleanupFn: () => void, interval: number = APP_CONFIG.PERFORMANCE.CLEANUP_INTERVAL) {
  useEffect(() => {
    const intervalId = setInterval(cleanupFn, interval);
    return () => clearInterval(intervalId);
  }, [cleanupFn, interval]);
}

// Event listener hook with cleanup
export function useEventListener<K extends keyof WindowEventMap>(
  eventName: K,
  handler: (event: WindowEventMap[K]) => void,
  element: Window | Document | HTMLElement = window,
  options?: boolean | AddEventListenerOptions
) {
  const savedHandler = useRef(handler);

  useEffect(() => {
    savedHandler.current = handler;
  }, [handler]);

  useEffect(() => {
    const eventListener = (event: WindowEventMap[K]) => savedHandler.current(event);
    element.addEventListener(eventName, eventListener, options);
    return () => element.removeEventListener(eventName, eventListener, options);
  }, [eventName, element, options]);
}

// Performance monitoring hook (dev only)
export function usePerformanceMonitor(componentName: string) {
  useEffect(() => {
    if (!APP_CONFIG.DEV.ENABLE_PERFORMANCE_MONITORING) return;

    const startTime = performance.now();
    return () => {
      const endTime = performance.now();
      console.log(`${componentName} render time: ${endTime - startTime}ms`);
    };
  });
}
