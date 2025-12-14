import { memo, useCallback, useMemo } from 'react';
import { FlatList, ListRenderItem, ViewStyle } from 'react-native';

interface OptimizedListProps<T> {
  data: T[];
  renderItem: ListRenderItem<T>;
  keyExtractor: (item: T) => string;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  onEndReached?: () => void;
  onEndReachedThreshold?: number;
  initialNumToRender?: number;
  maxToRenderPerBatch?: number;
  windowSize?: number;
}

export function OptimizedList<T>({
  data,
  renderItem,
  keyExtractor,
  style,
  contentContainerStyle,
  onEndReached,
  onEndReachedThreshold = 0.5,
  initialNumToRender = 10,
  maxToRenderPerBatch = 10,
  windowSize = 5
}: OptimizedListProps<T>) {
  const memoizedData = useMemo(() => data, [data]);
  const memoizedRenderItem = useCallback(renderItem, [renderItem]);
  const memoizedKeyExtractor = useCallback(keyExtractor, [keyExtractor]);

  return (
    <FlatList
      data={memoizedData}
      renderItem={memoizedRenderItem}
      keyExtractor={memoizedKeyExtractor}
      style={style}
      contentContainerStyle={contentContainerStyle}
      onEndReached={onEndReached}
      onEndReachedThreshold={onEndReachedThreshold}
      initialNumToRender={initialNumToRender}
      maxToRenderPerBatch={maxToRenderPerBatch}
      windowSize={windowSize}
      removeClippedSubviews={true}
      getItemLayout={(data, index) => ({
        length: 100, // Adjust based on your item height
        offset: 100 * index,
        index,
      })}
    />
  );
}

export function createMemoizedComponent<P extends object>(
  Component: React.ComponentType<P>,
  propsAreEqual?: (prevProps: Readonly<P>, nextProps: Readonly<P>) => boolean
) {
  return memo(Component, propsAreEqual);
}

export function useMemoizedCallback<T extends (...args: any[]) => any>(
  callback: T,
  dependencies: any[]
) {
  return useCallback(callback, dependencies);
}