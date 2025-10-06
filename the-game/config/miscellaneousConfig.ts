// Miscellaneous Configuration - Cấu hình cho Miscellaneous module
export const MISCELLANEOUS_CONFIG = {
  // Window settings
  WINDOW: {
    WIDTH: 500,
    HEIGHT: 350,
    MIN_WIDTH: 400,
    MIN_HEIGHT: 300,
    INITIAL_POSITION: { x: 150, y: 150 },
  },

  // Container styling
  CONTAINER: {
    PADDING: '20px',
    TEXT_ALIGN: 'center' as const,
    COLOR: 'white',
    HEIGHT: '100%',
    MIN_HEIGHT: '250px',
    DISPLAY: 'flex',
    FLEX_DIRECTION: 'column' as const,
    ALIGN_ITEMS: 'center',
    JUSTIFY_CONTENT: 'stretch',
  },

  // Grid layout
  GRID: {
    DISPLAY: 'grid',
    GRID_TEMPLATE_COLUMNS: 'repeat(3, 1fr)',
    GAP: '20px',
    WIDTH: '100%',
    MAX_WIDTH: '100%',
    FLEX: 1,
  },

  // Item configuration
  ITEMS: [
    {
      id: 'stickers',
      icon: '🏷️',
      label: 'Stickers',
      description: 'Bộ sưu tập sticker dễ thương',
      enabled: false,
      comingSoon: true,
    },
    {
      id: 'penholder',
      icon: '✏️',
      label: 'Penholder',
      description: 'Hộp đựng bút đáng yêu',
      enabled: false,
      comingSoon: true,
    },
  ],

  // Item card styling
  ITEM_CARD: {
    PADDING: '20px',
    BACKGROUND_COLOR: 'rgba(255,255,255,0.1)',
    BORDER_RADIUS: '12px',
    CURSOR: 'pointer',
    TRANSITION: 'all 0.3s ease',
    BORDER: '1px solid rgba(255,255,255,0.2)',
    DISPLAY: 'flex',
    FLEX_DIRECTION: 'column' as const,
    ALIGN_ITEMS: 'center',
    JUSTIFY_CONTENT: 'center',
    HEIGHT: '100%',
    MIN_HEIGHT: '200px',
  },

  // Hover effects
  HOVER: {
    BACKGROUND_COLOR: 'rgba(255,255,255,0.2)',
    TRANSFORM: 'translateY(-3px)',
    BOX_SHADOW: '0 8px 25px rgba(0,0,0,0.2)',
  },

  // Icon styling
  ICON: {
    FONT_SIZE: '32px',
    MARGIN_BOTTOM: '12px',
  },

  // Label styling
  LABEL: {
    FONT_SIZE: '14px',
    OPACITY: 1,
    FONT_WEIGHT: '600',
    COLOR: '#2D3748',
  },

  // Coming soon message
  COMING_SOON: {
    MARGIN_TOP: '20px',
    FONT_SIZE: '12px',
    OPACITY: 0.7,
    FONT_STYLE: 'italic',
    TEXT: 'Coming soon...',
  },

  // Image paths
  IMAGES: {
    BACKGROUND: '/images/Misc/background.png',
    STICKERS: {
      ICON: '/images/Misc/sticker.png',
      PREVIEW: '/images/Misc/sticker.png',
    },
    PENHOLDER: {
      ICON: '/images/Misc/pencil-case.png',
      PREVIEW: '/images/Misc/pencil-case.png',
    },
  },

  // Animation settings
  ANIMATION: {
    DURATION: 300,
    EASING: 'ease',
    HOVER_SCALE: 1.05,
    CLICK_SCALE: 0.95,
  },

  // Responsive breakpoints
  RESPONSIVE: {
    MOBILE: {
      GRID_COLUMNS: '1fr',
      ITEM_PADDING: '15px',
      ICON_SIZE: '24px',
      LABEL_SIZE: '12px',
    },
    TABLET: {
      GRID_COLUMNS: 'repeat(2, 1fr)',
      ITEM_PADDING: '18px',
      ICON_SIZE: '28px',
      LABEL_SIZE: '13px',
    },
  },

  // Feature flags
  FEATURES: {
    ENABLE_HOVER_EFFECTS: true,
    ENABLE_CLICK_ANIMATIONS: true,
    ENABLE_RESPONSIVE_DESIGN: true,
    ENABLE_ITEM_DESCRIPTIONS: false,
  },

  // Sticker Collection settings
  STICKER: {
    // Container styling
    CONTAINER: {
      WIDTH: '33.33%',
      PADDING: '15px',
      BACKGROUND_COLOR: '#FAF3DD',
      BORDER_RIGHT: '3px dashed #2D3748',
    },

    // Title styling
    TITLE: {
      FONT_SIZE: '18px',
      FONT_WEIGHT: '600',
      COLOR: '#2D3748',
      MARGIN_BOTTOM: '10px',
      TEXT_ALIGN: 'center' as const,
    },

    // Grid container
    GRID_CONTAINER: {
      DISPLAY: 'flex',
      FLEX_DIRECTION: 'column' as const,
      GAP: '6px',
      FLEX: 1,
      OVERFLOW: 'hidden',
    },

    // Icon grid
    ICON_GRID: {
      DISPLAY: 'flex',
      GAP: '8px',
      MARGIN_BOTTOM: '8px',
      JUSTIFY_CONTENT: 'flex-start' as const,
    },

    // Icon item
    ICON_ITEM: {
      WIDTH: '80px',
      HEIGHT: '100px',
      BACKGROUND_COLOR: 'rgba(255,255,255,0.1)',
      BORDER_RADIUS: '8px',
      PADDING: '3px',
      MARGIN_BOTTOM: '3px',
      BORDER: '1px solid rgba(255,255,255,0.2)',
      CURSOR: 'pointer',
      TRANSITION: 'all 0.2s ease',
      DISPLAY: 'flex',
      FLEX_DIRECTION: 'column' as const,
      ALIGN_ITEMS: 'center',
      JUSTIFY_CONTENT: 'flex-start',
    },

    // Icon image - Fixed size 64x64
    ICON_IMAGE: {
      WIDTH: '64px',
      HEIGHT: '64px',
      OBJECT_FIT: 'contain' as const,
    },

    // Icon label
    ICON_LABEL: {
      FONT_SIZE: '12px',
      COLOR: '#2D3748',
      TEXT_ALIGN: 'center' as const,
      MARGIN_TOP: '4px',
      LINE_HEIGHT: '1.2',
      MAX_WIDTH: '72px',
      OVERFLOW: 'hidden',
      TEXT_OVERFLOW: 'ellipsis',
      WHITE_SPACE: 'nowrap' as const,
    },

    // Hover effects
    ICON_HOVER: {
      BACKGROUND_COLOR: 'rgba(255,255,255,0.2)',
      TRANSFORM: 'scale(1.05)',
    },

    // Counter styling
    COUNTER: {
      FONT_SIZE: '10px',
      COLOR: '#4A5568',
      TEXT_ALIGN: 'center' as const,
      MARGIN_TOP: '8px',
      PADDING: '6px',
      BACKGROUND_COLOR: 'rgba(255,255,255,0.3)',
      BORDER_RADIUS: '4px',
    },

    // Responsive breakpoints - Max 8 slots per column to show all icons
    RESPONSIVE: {
      BREAKPOINTS: {
        SMALL: 200,
        MEDIUM: 300,
        LARGE: 400,
      },
      COLUMNS: {
        SMALL: 1,
        MEDIUM: 2,
        LARGE: 3,
        XLARGE: 3, // Max 3 columns
      },
      MAX_SLOTS_PER_COLUMN: 8, // Increased to show all 8 icons
      ICON_ITEM_WIDTH: 80,
      ICON_ITEM_HEIGHT: 100,
    },
  },

  // Icon Cloud settings
  ICON_CLOUD: {
    // Canvas size
    CANVAS: {
      WIDTH: 1000,
      HEIGHT: 1000,
    },
    
    // Sphere settings
    SPHERE: {
      RADIUS: 200,
      ICON_SIZE: 48,
    },
    
    // Interaction settings
    INTERACTION: {
      DRAG_SENSITIVITY: 0.002, // Reduced for smoother dragging
      AUTO_ROTATION_SPEED: 0.003, // Reduced for smoother auto-rotation
      MAX_AUTO_SPEED: 0.008, // Reduced for more stable rotation
    },
    
    // Visual settings
    VISUAL: {
      SCALE_FACTOR: 450, // Increased from 300
      OPACITY_FACTOR: 300, // Increased from 225
      MIN_OPACITY: 0.2,
      MAX_OPACITY: 1,
    },
  },
} as const;
