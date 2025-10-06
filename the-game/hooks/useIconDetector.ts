import { useEffect, useState } from 'react';
import { useGameContext } from '@/context/GameProvider';

// Định nghĩa các icon cần thiết cho từng module
const REQUIRED_ICONS = {
  memo: ['/icons/desktop/file_1.png', '/icons/desktop/file_5.png', '/icons/desktop/file_8.png', '/icons/desktop/file_9.png', '/icons/desktop/file_12.png'],
  gallery: ['/icons/desktop/book_1.png', '/icons/desktop/book_2.png'],
  logout: ['/icons/desktop/cat_3.png', '/icons/desktop/cat_8.png', '/icons/desktop/cat_13.png'],
  miscellaneous: ['/icons/desktop/bin_7.png', '/icons/desktop/bin_8.png']
};

export function useIconDetector() {
  const { customIconPaths } = useGameContext();
  const [isAllIconsCorrect, setIsAllIconsCorrect] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    // Kiểm tra tất cả 4 icon desktop
    const checkAllIcons = () => {
      const iconChecks = Object.entries(REQUIRED_ICONS).map(([module, allowedIcons]) => {
        const iconId = `desktop-${module}`;
        const currentIconPath = customIconPaths[iconId];
        
        // Nếu không có custom path, sử dụng default path từ config
        const defaultPath = getDefaultIconPath(module);
        const actualPath = currentIconPath || defaultPath;
        
        return allowedIcons.includes(actualPath);
      });

      const allCorrect = iconChecks.every(check => check === true);
      
      if (allCorrect && !isAllIconsCorrect) {
        setIsAllIconsCorrect(true);
        setShowNotification(true);
        
        // Tự động ẩn notification sau 5 giây
        setTimeout(() => {
          setShowNotification(false);
        }, 5000);
      } else if (!allCorrect) {
        setIsAllIconsCorrect(false);
      }
    };

    checkAllIcons();
  }, [customIconPaths, isAllIconsCorrect]);

  return {
    isAllIconsCorrect,
    showNotification,
    hideNotification: () => setShowNotification(false),
    shouldShowWateringCan: isAllIconsCorrect
  };
}

// Helper function để lấy default icon path
function getDefaultIconPath(module: string): string {
  const defaultPaths = {
    memo: '/icons/desktop/file_11.png',
    gallery: '/icons/desktop/book_3.png',
    logout: '/icons/desktop/cat_16.png',
    miscellaneous: '/icons/desktop/bin_5.png'
  };
  
  return defaultPaths[module as keyof typeof defaultPaths] || '';
}
