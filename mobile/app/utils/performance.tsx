import { useCallback, useState } from 'react';
import { InteractionManager } from 'react-native';

interface PerformanceOptions {
  delay?: number;
  timeout?: number;
}

export function useDelayedRender(
  shouldRender: boolean,
  options: PerformanceOptions = {}
) {
  const [isReady, setIsReady] = useState(false);

  const { delay = 0, timeout = 500 } = options;

  useCallback(() => {
    if (shouldRender) {
      const task = InteractionManager.runAfterInteractions(() => {
        setTimeout(() => {
          setIsReady(true);
        }, delay);
      });

      const timeoutId = setTimeout(() => {
        task.cancel();
        setIsReady(true);
      }, timeout);

      return () => {
        task.cancel();
        clearTimeout(timeoutId);
      };
    } else {
      setIsReady(false);
    }
  }, [shouldRender, delay, timeout]);

  return shouldRender && isReady;
}

export function withPerformanceOptimizations<P extends object>(
  Component: React.ComponentType<P>,
  options: PerformanceOptions = {}
) {
  return function OptimizedComponent(props: P) {
    const isReady = useDelayedRender(true, options);
    return isReady ? <Component {...props} /> : null;
  };
}
