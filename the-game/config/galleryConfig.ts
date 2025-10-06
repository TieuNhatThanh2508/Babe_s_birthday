// Gallery Configuration - Cấu hình cho Gallery module
export const GALLERY_CONFIG = {
  // Stickers configuration for left side
  STICKERS: {
    // Available sticker images (same as memo)
    IMAGES: [
      // Bear icons
      '/icons/bear/c++.png', '/icons/bear/coding.png', '/icons/bear/error.png', '/icons/bear/setting.png',
      // Cat icons
      '/icons/cat/cat_1.png', '/icons/cat/cat_2.png', '/icons/cat/cat_3.png', '/icons/cat/cat_4.png',
      '/icons/cat/cat_5.png', '/icons/cat/cat_6.png', '/icons/cat/cat_7.png', '/icons/cat/cat_8.png',
      '/icons/cat/cat_9.png', '/icons/cat/cat_10.png', '/icons/cat/cat_11.png', '/icons/cat/cat_12.png',
      '/icons/cat/cat_13.png', '/icons/cat/cat_14.png', '/icons/cat/cat_15.png', '/icons/cat/cat_16.png',
      '/icons/cat/cat_17.png', '/icons/cat/cat_18.png',
      // Food icons
      '/icons/food/food_1.png', '/icons/food/food_2.png', '/icons/food/food_3.png', '/icons/food/food_4.png',
      '/icons/food/food_5.png', '/icons/food/food_6.png', '/icons/food/food_7.png', '/icons/food/food_8.png',
      '/icons/food/food_9.png', '/icons/food/food_10.png', '/icons/food/food_11.png', '/icons/food/food_12.png',
      '/icons/food/food_13.png', '/icons/food/food_14.png', '/icons/food/food_15.png', '/icons/food/food_16.png',
      '/icons/food/food_17.png',
      // Val icons
      '/icons/val/val_1.png', '/icons/val/val_2.png', '/icons/val/val_3.png', '/icons/val/val_4.png',
      '/icons/val/val_5.png', '/icons/val/val_6.png', '/icons/val/val_7.png', '/icons/val/val_8.png',
      '/icons/val/val_9.png'
    ],
    // Sticker count range
    COUNT_RANGE: {
      min: 4,
      max: 8
    },
    // Sticker size range
    SIZE_RANGE: {
      min: 40,
      max: 80
    },
    // Position constraints (strictly within left side area)
    POSITION_CONSTRAINTS: {
      MIN_STICKER_DISTANCE: 80,
      LEFT_SIDE_AREA: {
        left: 0,
        right: 300,
        top: 0,
        bottom: 400
      }
    },
    // Animation settings
    ANIMATION: {
      flickInterval: 800,
      rotationFlickRange: {
        min: -10,
        max: 10
      }
    },
    // Initial rotation range for stickers
    ROTATION_RANGE: {
      min: -20,
      max: 20
    }
  },

  // Background Container
  BACKGROUND_CONTAINER: {
    width: '613px',
    height: '407px',
    backgroundImage: 'url(/images/Gallery/background.png)',
    backgroundSize: 'cover',
    backgroundRepeat: 'no-repeat',
    backgroundPosition: 'center',
    display: 'flex',
    flexDirection: 'row' as const,
    position: 'relative'
  },

  // Left Side (50%)
  LEFT_SIDE: {
    width: '50%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },

  // Right Side (50%) - Stack area
  RIGHT_SIDE: {
    width: '50%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-start', // Thay đổi từ 'center' sang 'flex-start'
    paddingLeft: '20px', // Thêm padding trái để căn chỉnh
    position: 'relative'
  },

  // Stack Configuration
  STACK: {
    // Kích thước card
    CARD_DIMENSIONS: {
      width: 150,
      height: 150,
    },
    
    // Hiệu ứng xoay
    ROTATION: {
      randomRotation: true,
      baseRotation: 2, 
      randomRange: 6,
    },
    
    // Độ nhạy kéo thả
    DRAG: {
      sensitivity: 180,
      sendToBackOnClick: false,
    },
    
    // Animation
    ANIMATION: {
      stiffness: 260,
      damping: 20,
      type: 'spring' as const,
    },
    
    // Scale effect - Tắt scale để giữ kích thước cố định
    SCALE: {
      baseScale: 1,
      scaleIncrement: 0, // Không thay đổi scale
      maxScaleReduction: 0, // Không giảm scale
    },
    
    // Transform origin
    TRANSFORM_ORIGIN: '90% 90%',
    
    // Perspective
    PERSPECTIVE: 600,
    
    // Card styling
    CARD_STYLE: {
      borderRadius: 20,
      borderWidth: 5,
      borderColor: '#fff',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
    },
    
    // Container styling - Không cần marginLeft nữa vì đã có RIGHT_SIDE
    CONTAINER_STYLE: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      width: '100%',
      height: '100%'
    },
    
    // Helper functions
    getCardScale: (index: number, totalCards: number) => {
      return GALLERY_CONFIG.STACK.SCALE.baseScale + 
             index * GALLERY_CONFIG.STACK.SCALE.scaleIncrement - 
             totalCards * GALLERY_CONFIG.STACK.SCALE.maxScaleReduction;
    },
    
    getCardRotation: (index: number, totalCards: number, randomRotate: number) => {
      return (totalCards - index - 1) * GALLERY_CONFIG.STACK.ROTATION.baseRotation + randomRotate;
    },
    
    getRandomRotation: () => {
      if (!GALLERY_CONFIG.STACK.ROTATION.randomRotation) return 0;
      return Math.random() * GALLERY_CONFIG.STACK.ROTATION.randomRange - (GALLERY_CONFIG.STACK.ROTATION.randomRange / 2);
    },
  },

  // Layout
  LAYOUT: {
    container: {
      padding: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      color: '#666',
      position: 'relative'
    }
  }
} as const;
