import { APP_CONFIG } from './appConfig';
import { CONSTANTS } from './constants';

export const DESKTOP_CONFIG = {
  // Background Music
  BGM: {
    MAIN_BGM_VOLUME: 0.3, // Volume for main background music
  },

  GRID: {
    SLOTS_X: CONSTANTS.GRID.SLOTS_X,
    SLOTS_Y: CONSTANTS.GRID.SLOTS_Y,
    ICON_MARGIN: CONSTANTS.SPACING.ICON_MARGIN,
    ICON_AREA_HEIGHT: CONSTANTS.GRID.ICON_AREA_HEIGHT_RATIO,
    CONTAINER_WIDTH: CONSTANTS.GRID.CONTAINER_WIDTH,
    CONTAINER_HEIGHT: CONSTANTS.GRID.CONTAINER_HEIGHT,
  },

  ICON: {
    SIZE: CONSTANTS.SIZES.ICON_SIZE,
    IMAGE_SIZE: CONSTANTS.SIZES.ICON_IMAGE_SIZE,
    PADDING: CONSTANTS.SIZES.ICON_PADDING,
    BORDER_RADIUS: 8,
    FONT_SIZE: CONSTANTS.FONT_SIZES.ICON_LABEL,
    LINE_HEIGHT: 1.2,
  },

  ICON_INTERACTION: {
    HOVER_BACKGROUND: 'rgba(255, 255, 255, 0.2)',
    HOVER_SCALE: CONSTANTS.SCALE.HOVER,
    DRAGGING_OPACITY: CONSTANTS.OPACITY.DRAGGING,
    DRAGGING_Z_INDEX: 3000,
  },

  WINDOW_STYLE: {
    WIDTH: 600,
    HEIGHT: 400,
    BORDER_RADIUS: APP_CONFIG.UI.RADIUS.LG,
    SHADOW: '10px 15px 25px rgba(0,0,0,.3)',
    Z_INDEX: APP_CONFIG.UI.Z_INDEX.WINDOWS,
    INITIAL_POSITION: { x: 120, y: 120 },
    WINDOW_COLORS: {
      BACKGROUND: '#FFF8E1',
      BACKGROUND_ALT: '#FAF3DD',
      TITLE_BAR: '#F4B6D9',
      TITLE_BORDER: '#000000',
      BORDER: '#000000',
    },
    TITLE_BAR: {
      HEIGHT_AUTO: true,
      PADDING_VERTICAL: 10,
      PADDING_HORIZONTAL: 12,
      FONT_SIZE: '14px',
      FONT_WEIGHT: '500',
      COLOR: '#333',
      MIN_HEIGHT: 18,
    },
    CONTROL_BUTTONS: {
      SIZE: 10,
      SPACING: 8,
      COLORS: {
        CLOSE: '#EB5757',
        MINIMIZE: '#FFD966',
        MAXIMIZE: '#6FCF97',
      },
      POSITION: {
        LEFT: 12,
        TOP: 10,
      },
    },
    RESPONSIVE: {
      MIN_WIDTH: 300,
      MIN_HEIGHT: 200,
      CONTENT_PADDING: 16,
      RESIZE_HANDLE_SIZE: 8,
    },
  },

  ICON_CONFIGS: {
    PUZZLE: {
      key: 'PUZZLE',
      path: '/icons/desktop/box_1.png ',
      label: 'The Game',
      app: 'puzzle' as const,
      hasFunction: true
    },
    MEMO: {
      key: 'MEMO',
      path: '/icons/desktop/file_11.png',
      label: 'Memo',
      app: 'memo' as const,
      hasFunction: true
    },
    GALLERY: {
      key: 'GALLERY',
      path: '/icons/desktop/book_3.png',
      label: 'Gallery',
      app: 'gallery' as const,
      hasFunction: true
    },
    LOGOUT: {
      key: 'LOGOUT',
      path: '/icons/desktop/cat_16.png',
      label: 'Logout',
      app: 'logout' as const,
      hasFunction: true
    },
    MISCELLANEOUS: {
      key: 'MISCELLANEOUS',
      path: '/icons/desktop/bin_5.png',
      label: 'Miscellaneous',
      app: 'miscellaneous' as const,
      hasFunction: true
    },
  },

  getInitialIconPositions: () => {
    const positions: Record<string, { row: number; column: number }> = {};
    const iconKeys = Object.keys(DESKTOP_CONFIG.ICON_CONFIGS);
    
    iconKeys.forEach((key, index) => {
      const config = DESKTOP_CONFIG.ICON_CONFIGS[key as keyof typeof DESKTOP_CONFIG.ICON_CONFIGS];
      const column = Math.floor(index / DESKTOP_CONFIG.GRID.SLOTS_Y);
      const row = index % DESKTOP_CONFIG.GRID.SLOTS_Y;
      positions[config.key] = { row, column };
    });
    
    return positions;
  },
} as const;
