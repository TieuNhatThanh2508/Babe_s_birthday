export const MEMO_CONFIG = {
  // Stickers configuration
  STICKERS: {
    // Available sticker images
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
      min: 3,
      max: 6
    },
    // Sticker size range
    SIZE_RANGE: {
      min: 50,
      max: 70
    },
      // Position constraints (around invisible square edges)
      POSITION_CONSTRAINTS: {
        MIN_STICKER_DISTANCE: 120, // Increased to prevent overlap
        INVISIBLE_SQUARE: {
          left: 20,
          right: 400,
          top: 70,
          bottom: 300
        }
      },
    // Animation settings
    ANIMATION: {
      flickInterval: 500,
      rotationFlickRange: {
        min: -8,
        max: 8
      }
    },
    // Initial rotation range for stickers
    ROTATION_RANGE: {
      min: -15,
      max: 15
    }
  },

  // H1 tag position
  H1: {
    position: {
      left: '20px',
      top: '20px'
    },
    style: {
      margin: '0',
      color: '#333',
      fontSize: '24px',
      fontWeight: 'bold',
      zIndex: 15,
      whiteSpace: 'nowrap' as const,
      overflow: 'hidden' as const,
      textOverflow: 'ellipsis' as const,
      maxWidth: 'calc(100% - 40px)'
    }
  },

  // Background div position and style
  BACKGROUND_DIV: {
    position: {
      top: '70px',
      width: '400px',
      height: '300px'
    },
    style: {
      backgroundImage: 'url(/images/Memo/memo_hidden.png.png)',
      backgroundSize: 'contain' as const,
      backgroundRepeat: 'no-repeat' as const,
      backgroundPosition: 'center' as const,
      display: 'flex' as const,
      flexDirection: 'column' as const,
      alignItems: 'center' as const,
      justifyContent: 'center' as const,
      padding: '20px',
      boxSizing: 'border-box' as const,
      zIndex: 10
    }
  },

  // P tags positions and styles
  P_TAGS: {
    // First paragraph
    P1: {
      position: {
        left: '70px',
        top: '129px'
      },
      style: {
        color: '#333',
        fontSize: '16px',
        lineHeight: '1.3',
        margin: '2px 0',
        textAlign: 'center' as const,
        fontWeight: '500',
        zIndex: 11
      },
      content: 'Trước tiên, mừng sinh nhật em nè!'
    },

    // Second paragraph
    P2: {
      position: {
        left: '70px',
        top: '183px'
      },
      style: {
        color: '#333',
        fontSize: '16px',
        lineHeight: '1.3',
        margin: '2px 0',
        textAlign: 'center' as const,
        fontWeight: '500',
        zIndex: 11
      },
      content: 'Tuổi mới, anh chúc em luôn vui vẻ, '
    },

    // Third paragraph
    P3: {
        position: {
          left: '70px',
          top: '236px'
        },
        style: {
          color: '#333',
          fontSize: '16px',
          lineHeight: '1.3',
          margin: '2px 0',
          textAlign: 'center' as const,
          fontWeight: '500',
          zIndex: 11
        },
        content: 'hạnh phúc và luôn bùng nổ như mọi khi nhé!'
      },

    // Fourth paragraph
    P4: {
      position: {
        left: '70px',
        top: '290px'
      },
      style: {
        color: '#333',
        fontSize: '16px',
        lineHeight: '1.3',
        margin: '2px 0',
        textAlign: 'center' as const,
        fontWeight: '500',
        zIndex: 11
      },
      content: 'Nhân tiện, em thích màu gì á nhỉ? XD'
    }
  }
} as const;
