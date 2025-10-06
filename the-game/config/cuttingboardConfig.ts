// Cutting Board Configuration
export const CUTTINGBOARD_CONFIG = {
  // Apple settings in cutting board
  APPLE: {
    SPAWN_POSITION: { x: 170, y: 170 },
    SCALE: 300,
    Z_INDEX: 10, // Lower than knife
  },

  // Knife settings
  KNIFE: {
    SPAWN_POSITION: { x: -100, y: 150 },
    SCALE: 300,
    ROTATION: 45, // degrees
    Z_INDEX: 1000, // Higher than apple
  },

  // Cutting board background settings
  BACKGROUND: {
    POSITION: { x: 50, y: 50 },
    SIZE: { width: 500, height: 500 },
    ROTATION: 45, // degrees
    OPACITY: 0.8,
  },

  // Window settings
  WINDOW: {
    BACKGROUND_COLOR: 'transparent',
  },

  // Animation settings
  ANIMATION: {
    APPLE_TRANSFORM_DURATION: 1000, // ms
    APPLE_TRANSFORM_EASING: 'cubic-bezier(0.4, 0, 0.2, 1)',
    KNIFE_CUT_DURATION: 300, // ms
    KNIFE_CUT_ANGLE: -15, // degrees (negative = left tilt)
    KNIFE_CUT_EASING: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    DESKTOP_APPLE_SPAWN_DURATION: 800, // ms
    DESKTOP_APPLE_GROW_DURATION: 2000, // ms
    QR_CODE_APPEAR_DURATION: 1000, // ms
    QR_CODE_IDLE_DURATION: 3000, // ms
  },

  // Desktop apple settings
  DESKTOP_APPLE: {
    SPAWN_POSITION: { x: '50%', y: '50%' }, // Center of screen
    SPAWN_SCALE: 300,
    FINAL_SCALE: 2000, // Large enough to cover screen
  },

  // QR Code settings
  QR_CODE: {
    SIZE: 500,
    POSITION: { x: '50%', y: '50%' }, // Center of screen
  },
};
