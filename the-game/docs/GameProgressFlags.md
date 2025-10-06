# Game Progress Flags System

## Tổng quan
Hệ thống progress flags được thiết kế để theo dõi các key actions trong game và cung cấp gợi ý thông minh cho người chơi.

## Danh sách Key Actions

### 1. Desktop Actions
- **`openedTheGameFirstTime`**: Mở icon The Game trên desktop lần đầu
- **`openedStickerFirstTime`**: Mở icon Sticker trong Miscellaneous lần đầu  
- **`changedAllIconsSuccessfully`**: Thay đổi cả 4 icon từ Memo đến Misc trong stickers thành công (chỉ tính lúc hoàn thành cả 4)

### 2. Puzzle Actions
- **`wateredSaplingSuccessfully`**: Kéo watering can vào sapling thành công
- **`shookTreeUntilAppleSpawned`**: Lắc tree đến khi apple rời xuống (chỉ tính lúc apple đã được spawn)
- **`draggedAppleToCuttingboard`**: Kéo apple vào cuttingboard thành công
- **`cutAppleWithKnife`**: Knife cắt apple thành công
- **`clickedApple2`**: Apple_2 được click thành công

## Cách sử dụng

### Import hook
```typescript
import { useGameProgress } from '@/hooks/useGameProgress';
```

### Sử dụng trong component
```typescript
const { 
  flags,
  setOpenedTheGameFirstTime,
  setWateredSaplingSuccessfully,
  getNextSuggestedAction,
  getProgressPercentage 
} = useGameProgress();
```

### Các function có sẵn

#### Action Setters
- `setOpenedTheGameFirstTime()`
- `setOpenedStickerFirstTime()`
- `setChangedAllIconsSuccessfully()`
- `setWateredSaplingSuccessfully()`
- `setShookTreeUntilAppleSpawned()`
- `setDraggedAppleToCuttingboard()`
- `setCutAppleWithKnife()`
- `setClickedApple2()`

#### Utility Functions
- `resetProgress()`: Reset tất cả flags về false
- `getCompletedActionsCount()`: Số actions đã hoàn thành
- `getTotalActionsCount()`: Tổng số actions (8)
- `isActionCompleted(action)`: Kiểm tra action đã hoàn thành chưa
- `getProgressPercentage()`: Phần trăm hoàn thành (0-100)
- `getNextSuggestedAction()`: Gợi ý action tiếp theo

## Tích hợp với FrogAdvisor

FrogAdvisor đã được cập nhật để:
- Sử dụng `getNextSuggestedAction()` thay vì logic cũ
- Hiển thị progress bar với phần trăm hoàn thành
- Cung cấp gợi ý thông minh dựa trên tiến độ thực tế

## Lưu trữ

Progress được lưu tự động vào `localStorage` với key `gameProgressFlags` và sẽ được khôi phục khi reload trang.

## Ví dụ tích hợp

```typescript
// Trong component khi user mở The Game lần đầu
const handleOpenTheGame = () => {
  if (!flags.openedTheGameFirstTime) {
    setOpenedTheGameFirstTime();
  }
  // ... logic mở game
};

// Trong component khi user cắt apple thành công
const handleAppleCut = () => {
  if (!flags.cutAppleWithKnife) {
    setCutAppleWithKnife();
  }
  // ... logic cắt apple
};
```

## Lợi ích

1. **Gợi ý thông minh**: FrogAdvisor biết chính xác người chơi đang ở đâu
2. **Progress tracking**: Theo dõi tiến độ game một cách chính xác
3. **Persistence**: Tiến độ được lưu và khôi phục
4. **Extensible**: Dễ dàng thêm key actions mới
5. **Type safety**: Full TypeScript support
