// Memoization utilities for performance optimization
import { useMemo, useCallback, memo, useRef } from 'react';
import { APP_CONFIG } from '@/config/appConfig';

// Memoized component wrapper with performance monitoring
export function withMemoization<T extends React.ComponentType<any>>(
  Component: T,
  displayName?: string
): T {
  const MemoizedComponent = memo(Component);
  if (displayName) {
    MemoizedComponent.displayName = displayName;
  }
  return MemoizedComponent as T;
}

// Memoized style object creator
export function useMemoizedStyles<T extends Record<string, any>>(
  styleFactory: () => T,
  deps: React.DependencyList
): T {
  return useMemo(styleFactory, deps);
}

// Memoized callback with dependency optimization
export function useOptimizedCallback<T extends (...args: any[]) => any>(
  callback: T,
  deps: React.DependencyList
): T {
  return useCallback(callback, deps);
}

// Memoized value with deep comparison
export function useDeepMemo<T>(
  factory: () => T,
  deps: React.DependencyList
): T {
  const ref = useRef<{ deps: React.DependencyList; value: T }>();
  
  if (!ref.current || !deepEqual(ref.current.deps, deps)) {
    ref.current = { deps, value: factory() };
  }
  
  return ref.current.value;
}

// Deep equality check
function deepEqual(a: any, b: any): boolean {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (typeof a !== typeof b) return false;
  
  if (typeof a === 'object') {
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    
    if (Array.isArray(a)) {
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i++) {
        if (!deepEqual(a[i], b[i])) return false;
      }
      return true;
    }
    
    const keysA = Object.keys(a);
    const keysB = Object.keys(b);
    
    if (keysA.length !== keysB.length) return false;
    
    for (const key of keysA) {
      if (!keysB.includes(key)) return false;
      if (!deepEqual(a[key], b[key])) return false;
    }
    
    return true;
  }
  
  return false;
}

// Memoized selector for complex state
export function useMemoizedSelector<T, R>(
  selector: (state: T) => R,
  state: T,
  deps?: React.DependencyList
): R {
  return useMemo(() => selector(state), deps || [state]);
}

// Memoized event handler factory
export function useMemoizedEventHandler<T extends (...args: any[]) => any>(
  handler: T,
  deps: React.DependencyList
): T {
  return useCallback(handler, deps);
}

// Memoized configuration object
export function useMemoizedConfig<T extends Record<string, any>>(
  configFactory: () => T,
  deps: React.DependencyList
): T {
  return useMemo(configFactory, deps);
}

// Performance monitoring for memoization
export function useMemoizationMonitor(
  componentName: string,
  deps: React.DependencyList
) {
  const renderCount = useRef(0);
  const lastDeps = useRef(deps);
  
  renderCount.current++;
  
  if (APP_CONFIG.DEV.ENABLE_PERFORMANCE_MONITORING) {
    const depsChanged = !deepEqual(lastDeps.current, deps);
    console.log(`${componentName} render #${renderCount.current}, deps changed: ${depsChanged}`);
    lastDeps.current = deps;
  }
}

// Memoized style object with performance tracking
export function useTrackedMemoizedStyle<T extends Record<string, any>>(
  styleFactory: () => T,
  deps: React.DependencyList,
  componentName: string
): T {
  useMemoizationMonitor(componentName, deps);
  return useMemo(styleFactory, deps);
}

// Memoized callback with performance tracking
export function useTrackedMemoizedCallback<T extends (...args: any[]) => any>(
  callback: T,
  deps: React.DependencyList,
  componentName: string
): T {
  useMemoizationMonitor(componentName, deps);
  return useCallback(callback, deps);
}

// Batch state updates for performance
export function useBatchedState<T>(
  initialState: T
): [T, (updater: (prev: T) => T) => void] {
  const [state, setState] = React.useState(initialState);
  const batchRef = useRef<((prev: T) => T)[]>([]);
  const timeoutRef = useRef<NodeJS.Timeout>();
  
  const batchedSetState = useCallback((updater: (prev: T) => T) => {
    batchRef.current.push(updater);
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      setState(prev => {
        let newState = prev;
        for (const update of batchRef.current) {
          newState = update(newState);
        }
        batchRef.current = [];
        return newState;
      });
    }, 0);
  }, []);
  
  return [state, batchedSetState];
}

// Import React for useBatchedState
import React from 'react';
