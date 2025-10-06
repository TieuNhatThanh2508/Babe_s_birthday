# Optimization Guide - Hướng dẫn tối ưu hóa codebase

## Tổng quan

Codebase đã được tối ưu hóa toàn diện với các cải tiến về:
- **Performance**: Memoization, debouncing, throttling
- **Maintainability**: Centralized configs, naming conventions
- **Consistency**: Automated checks, standardized patterns
- **Developer Experience**: Better tooling, clear structure

## Cấu trúc tối ưu hóa

### 1. Configuration System

#### `config/appConfig.ts`
- **Mục đích**: Cấu hình tổng thể của ứng dụng
- **Chứa**: Metadata, performance settings, UI constants, colors, spacing
- **Sử dụng**: Import để lấy các giá trị cấu hình chung

```typescript
import { APP_CONFIG } from '@/config/appConfig';

// Sử dụng
const zIndex = APP_CONFIG.UI.Z_INDEX.WINDOWS;
const animationDuration = APP_CONFIG.UI.ANIMATION.NORMAL;
```

#### `config/constants.ts`
- **Mục đích**: Tập trung tất cả magic numbers và strings
- **Chứa**: Animation durations, timing delays, sizes, colors, etc.
- **Sử dụng**: Thay thế tất cả hardcoded values

```typescript
import { CONSTANTS } from '@/config/constants';

// Thay vì hardcode
const delay = 300; // ❌

// Sử dụng constant
const delay = CONSTANTS.ANIMATION.NORMAL; // ✅
```

#### `config/namingConventions.ts`
- **Mục đích**: Chuẩn hóa naming patterns
- **Chứa**: Rules cho files, variables, CSS classes, events
- **Sử dụng**: Validation và suggestions

```typescript
import { validateNaming } from '@/config/namingConventions';

// Kiểm tra naming
const isValid = validateNaming.isCamelCase('handleClick'); // ✅
```

### 2. Performance Utilities

#### `utils/performance.ts`
- **Mục đích**: Performance optimization hooks
- **Chứa**: Debounce, throttle, animation frame, event listeners
- **Sử dụng**: Tối ưu hóa performance trong components

```typescript
import { useDebounce, useThrottle, useAnimationFrame } from '@/utils/performance';

// Debounce input
const debouncedSearch = useDebounce(searchFunction, 300);

// Throttle scroll
const throttledScroll = useThrottle(scrollHandler, 16);

// Animation frame
useAnimationFrame(animationFunction, [dependency]);
```

#### `utils/memoization.ts`
- **Mục đích**: Advanced memoization utilities
- **Chứa**: Deep memo, tracked memo, batched state
- **Sử dụng**: Tối ưu hóa re-renders

```typescript
import { useMemoizedStyles, useDeepMemo } from '@/utils/memoization';

// Memoized styles
const styles = useMemoizedStyles(() => ({
  width: '100px',
  height: '100px'
}), [dependency]);

// Deep memo for complex objects
const complexValue = useDeepMemo(() => complexCalculation(), [deps]);
```

### 3. Consistency Checking

#### `utils/consistency.ts`
- **Mục đích**: Automated consistency checking
- **Chứa**: Naming validation, magic number detection, unused imports
- **Sử dụng**: Code quality assurance

```typescript
import { consistencyChecker } from '@/utils/consistency';

// Check file consistency
const report = consistencyChecker.checkFile(code, fileName);
console.log(report.summary); // { total: 5, errors: 0, warnings: 3, infos: 2 }
```

## Best Practices

### 1. Configuration Management

#### ✅ Do
```typescript
// Sử dụng constants
const WINDOW_OFFSET = CONSTANTS.SPACING.WINDOW_OFFSET;

// Sử dụng app config
const zIndex = APP_CONFIG.UI.Z_INDEX.WINDOWS;

// Sử dụng desktop config
const iconSize = DESKTOP_CONFIG.ICON.SIZE;
```

#### ❌ Don't
```typescript
// Hardcode values
const WINDOW_OFFSET = 30; // ❌

// Magic numbers
const zIndex = 20; // ❌

// Inline styles
const iconSize = 96; // ❌
```

### 2. Performance Optimization

#### ✅ Do
```typescript
// Memoize expensive calculations
const expensiveValue = useMemo(() => {
  return heavyCalculation(data);
}, [data]);

// Memoize callbacks
const handleClick = useCallback(() => {
  doSomething();
}, [dependency]);

// Use performance utilities
const debouncedSearch = useDebounce(searchFunction, 300);
```

#### ❌ Don't
```typescript
// Recreate objects on every render
const styles = { width: '100px' }; // ❌

// Recreate functions on every render
const handleClick = () => doSomething(); // ❌

// No debouncing for frequent events
const handleInput = (e) => search(e.target.value); // ❌
```

### 3. Naming Conventions

#### ✅ Do
```typescript
// Constants
const WINDOW_OFFSET = 30;

// Functions
const handleClick = () => {};
const updatePosition = () => {};

// Components
const LoginPage = () => {};

// Hooks
const useGame = () => {};

// Props
const { onClick, isSelected } = props;
```

#### ❌ Don't
```typescript
// Inconsistent naming
const window_offset = 30; // ❌
const HandleClick = () => {}; // ❌
const usegame = () => {}; // ❌
```

### 4. Error Handling

#### ✅ Do
```typescript
// Try-catch for async operations
const fetchData = async () => {
  try {
    const data = await api.getData();
    return data;
  } catch (error) {
    logger.error('Failed to fetch data', error);
    throw error;
  }
};

// Error boundaries
<ErrorBoundary fallback={<ErrorFallback />}>
  <Component />
</ErrorBoundary>
```

#### ❌ Don't
```typescript
// No error handling
const fetchData = async () => {
  const data = await api.getData(); // ❌
  return data;
};
```

## Migration Guide

### Từ hardcoded values sang constants

#### Before
```typescript
const styles = {
  width: 96,
  height: 96,
  borderRadius: 8,
  color: '#3B82F6'
};
```

#### After
```typescript
import { CONSTANTS } from '@/config/constants';

const styles = {
  width: CONSTANTS.SIZES.ICON_SIZE,
  height: CONSTANTS.SIZES.ICON_SIZE,
  borderRadius: CONSTANTS.RADIUS.MD,
  color: CONSTANTS.COLORS.PRIMARY
};
```

### Từ inline styles sang memoized styles

#### Before
```typescript
const Component = ({ isActive }) => {
  return (
    <div style={{
      width: '100px',
      height: '100px',
      backgroundColor: isActive ? 'blue' : 'gray'
    }}>
      Content
    </div>
  );
};
```

#### After
```typescript
import { useMemoizedStyles } from '@/utils/memoization';

const Component = ({ isActive }) => {
  const styles = useMemoizedStyles(() => ({
    width: '100px',
    height: '100px',
    backgroundColor: isActive ? 'blue' : 'gray'
  }), [isActive]);

  return <div style={styles}>Content</div>;
};
```

## Monitoring và Debugging

### Performance Monitoring
```typescript
import { usePerformanceMonitor } from '@/utils/performance';

const Component = () => {
  usePerformanceMonitor('ComponentName');
  // Component logic
};
```

### Consistency Checking
```typescript
import { consistencyChecker } from '@/utils/consistency';

// Check single file
const report = consistencyChecker.checkFile(code, 'Component.tsx');

// Check multiple files
const report = consistencyChecker.checkFiles([
  { name: 'Component1.tsx', content: code1 },
  { name: 'Component2.tsx', content: code2 }
]);
```

## Kết luận

Hệ thống tối ưu hóa này giúp:
- **Giảm chi phí bảo trì**: Centralized configs, consistent patterns
- **Tăng performance**: Memoization, debouncing, throttling
- **Cải thiện DX**: Better tooling, clear structure
- **Đảm bảo quality**: Automated consistency checks

Sử dụng các utilities và configs này để duy trì codebase sạch, nhanh và dễ bảo trì.
