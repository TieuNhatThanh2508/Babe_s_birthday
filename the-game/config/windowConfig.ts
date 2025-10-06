export const WINDOW_CONFIG = {
  TITLE_BAR_COLORS: {
    gallery: '#FFB6C1',
    puzzle: '#DDA0DD',
    memo: '#FFE4B5',
    logout: '#87CEEB',
    miscellaneous: '#98FB98',
    stickers: '#FFA07A',
    cuttingboard: '#4299e1',
    default: '#F0F8FF',
  },
  
  WINDOW_SIZES: {
    gallery: { 
      width: 700, 
      height: 500,
      minWidth: 700,
      minHeight: 500
    },
    puzzle: { 
      width: 300, 
      height: 200,
      minWidth: 300,
      minHeight: 200
    },
    memo: { width: 500, height: 450 },
    logout: { width: 400, height: 300 },
    miscellaneous: { width: 500, height: 350 },
    stickers: { 
      width: 800, 
      height: 700,
      minWidth: 650,
      minHeight: 700
    },
    cuttingboard: { 
      width: 600, 
      height: 600,
      minWidth: 600,
      minHeight: 600
    },
    default: { width: 500, height: 350 },
  },
  
  INITIAL_POSITIONS: {
    gallery: { x: 120, y: 120 },
    puzzle: { x: 200, y: 200 },
    memo: { x: 280, y: 280 },
    logout: { x: 360, y: 360 },
    miscellaneous: { x: 440, y: 440 },
    stickers: { x: 520, y: 520 },
    cuttingboard: { x: 600, y: 600 },
    default: { x: 120, y: 120 },
  },
  
  getTitleBarColor: (app: string): string => {
    return WINDOW_CONFIG.TITLE_BAR_COLORS[app as keyof typeof WINDOW_CONFIG.TITLE_BAR_COLORS] 
      || WINDOW_CONFIG.TITLE_BAR_COLORS.default;
  },
  
  getWindowSize: (app: string) => {
    return WINDOW_CONFIG.WINDOW_SIZES[app as keyof typeof WINDOW_CONFIG.WINDOW_SIZES] 
      || WINDOW_CONFIG.WINDOW_SIZES.default;
  },
  
  getInitialPosition: (app: string) => {
    return WINDOW_CONFIG.INITIAL_POSITIONS[app as keyof typeof WINDOW_CONFIG.INITIAL_POSITIONS] 
      || WINDOW_CONFIG.INITIAL_POSITIONS.default;
  },
} as const;
