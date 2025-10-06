// App Configuration - Centralized constants and settings
export const APP_CONFIG = {
  // App metadata
  APP: {
    NAME: "Babe's Birthday",
    VERSION: "1.0.0",
    DESCRIPTION: "Interactive birthday experience",
  },

  // Performance settings
  PERFORMANCE: {
    // Animation frame rates
    ANIMATION_FPS: 60,
    // Debounce delays
    DEBOUNCE_DELAY: 300,
    // Throttle delays
    THROTTLE_DELAY: 16, // ~60fps
    // Memory management
    MAX_CACHE_SIZE: 100,
    CLEANUP_INTERVAL: 30000, // 30 seconds
  },

  // UI Constants
  UI: {
    // Z-index layers
    Z_INDEX: {
      BACKGROUND: 0,
      ICONS: 10,
      WINDOWS: 20,
      MODALS: 1000,
      TOOLTIPS: 2000,
      DRAGGING: 3000,
    },
    
    // Animation durations (ms)
    ANIMATION: {
      FAST: 150,
      NORMAL: 300,
      SLOW: 500,
      VERY_SLOW: 1000,
    },

    // Colors palette
    COLORS: {
      PRIMARY: '#3B82F6',
      SECONDARY: '#6B7280',
      SUCCESS: '#10B981',
      WARNING: '#F59E0B',
      ERROR: '#EF4444',
      INFO: '#06B6D4',
      
      // Grays
      GRAY_50: '#F9FAFB',
      GRAY_100: '#F3F4F6',
      GRAY_200: '#E5E7EB',
      GRAY_300: '#D1D5DB',
      GRAY_400: '#9CA3AF',
      GRAY_500: '#6B7280',
      GRAY_600: '#4B5563',
      GRAY_700: '#374151',
      GRAY_800: '#1F2937',
      GRAY_900: '#111827',
    },

    // Spacing scale
    SPACING: {
      XS: 4,
      SM: 8,
      MD: 16,
      LG: 24,
      XL: 32,
      XXL: 48,
    },

    // Border radius
    RADIUS: {
      SM: 4,
      MD: 8,
      LG: 12,
      XL: 16,
      FULL: 9999,
    },

    // Shadows
    SHADOWS: {
      SM: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
      MD: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      LG: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
      XL: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
    },
  },

  // Event handling
  EVENTS: {
    // Mouse events
    MOUSE: {
      DOUBLE_CLICK_DELAY: 200,
      LONG_PRESS_DELAY: 500,
      DRAG_THRESHOLD: 5,
    },
    
    // Keyboard events
    KEYBOARD: {
      REPEAT_DELAY: 500,
      REPEAT_INTERVAL: 50,
    },
  },

  // Storage keys
  STORAGE: {
    GAME_STATE: 'babe-birthday-game-state',
    ICON_POSITIONS: 'babe-birthday-icon-positions',
    WINDOW_POSITIONS: 'babe-birthday-window-positions',
    USER_PREFERENCES: 'babe-birthday-user-preferences',
  },

  // API endpoints (if needed)
  API: {
    BASE_URL: process.env.NEXT_PUBLIC_API_URL || '',
    TIMEOUT: 10000,
    RETRY_ATTEMPTS: 3,
  },

  // Development settings
  DEV: {
    ENABLE_LOGGING: process.env.NODE_ENV === 'development',
    ENABLE_DEBUG_PANEL: process.env.NODE_ENV === 'development',
    ENABLE_PERFORMANCE_MONITORING: process.env.NODE_ENV === 'development',
  },
} as const;

// Type definitions for better type safety
export type AppConfig = typeof APP_CONFIG;
export type ZIndexLayer = keyof typeof APP_CONFIG.UI.Z_INDEX;
export type AnimationSpeed = keyof typeof APP_CONFIG.UI.ANIMATION;
export type ColorName = keyof typeof APP_CONFIG.UI.COLORS;
export type SpacingSize = keyof typeof APP_CONFIG.UI.SPACING;
export type RadiusSize = keyof typeof APP_CONFIG.UI.RADIUS;
export type ShadowSize = keyof typeof APP_CONFIG.UI.SHADOWS;
