// Puzzle Configuration - Cấu hình cho Puzzle module
export const PUZZLE_CONFIG = {
  // Window settings
  WINDOW: {
    WIDTH: 350,
    HEIGHT: 250,
    MIN_WIDTH: 350,
    MIN_HEIGHT: 250,
    INITIAL_POSITION: { x: 200, y: 200 },
  },

  // Container styling
  CONTAINER: {
    PADDING: '20px',
    BACKGROUND_COLOR: 'transparent',
  },

  // Input section
  INPUT_SECTION: {
    FLEX: 1,
    DISPLAY: 'flex',
    FLEX_DIRECTION: 'column' as const,
    ALIGN_ITEMS: 'center',
    JUSTIFY_CONTENT: 'center',
    GAP: '20px',
  },

  // Title styling
  TITLE: {
    FONT_SIZE: '24px',
    FONT_WEIGHT: '600',
    COLOR: '#2d3748',
    MARGIN: 0,
    TEXT_ALIGN: 'center' as const,
  },

  // Input boxes
  INPUT_BOXES: {
    DISPLAY: 'flex',
    GAP: '12px',
    ALIGN_ITEMS: 'center',
  },

  // Individual input box
  INPUT_BOX: {
    WIDTH: '60px',
    HEIGHT: '60px',
    FONT_SIZE: '24px',
    FONT_WEIGHT: '600',
    TEXT_ALIGN: 'center' as const,
    BORDER: '3px solid #e2e8f0',
    BORDER_RADIUS: '12px',
    BACKGROUND_COLOR: '#ffffff',
    COLOR: '#2d3748',
    OUTLINE: 'none',
    TRANSITION: 'all 0.2s ease',
    BOX_SHADOW: '0 2px 4px rgba(0, 0, 0, 0.1)',
    CURSOR: 'text',
    MAX_LENGTH: 1,
  },

  // Input box focus state
  INPUT_FOCUS: {
    BORDER_COLOR: '#4299e1',
    BOX_SHADOW: '0 0 0 3px rgba(66, 153, 225, 0.1)',
  },

  // Input box blur state
  INPUT_BLUR: {
    BORDER_COLOR: '#e2e8f0',
    BOX_SHADOW: '0 2px 4px rgba(0, 0, 0, 0.1)',
  },

  // Instruction text
  INSTRUCTION: {
    FONT_SIZE: '14px',
    COLOR: '#718096',
    TEXT_ALIGN: 'center' as const,
    MARGIN: 0,
    FONT_STYLE: 'italic' as const,
  },

  // Image section
  IMAGE_SECTION: {
    FLEX: 1,
    DISPLAY: 'flex',
    ALIGN_ITEMS: 'flex-end',
    JUSTIFY_CONTENT: 'center',
    PADDING_BOTTOM: '20px',
  },

  // Sapling image
  SAPLING_IMAGE: {
    MAX_WIDTH: '200px',
    MAX_HEIGHT: '200px',
    OBJECT_FIT: 'contain' as const,
    FILTER: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1))',
  },

  // Animation settings
  ANIMATION: {
    TRANSITION_DURATION: '0.2s',
    TRANSITION_EASING: 'ease',
  },

  // Validation settings
  VALIDATION: {
    ALLOWED_PATTERN: /^\d*$/,
    MAX_INPUT_LENGTH: 1,
    TOTAL_INPUTS: 4,
  },

  // Apple settings
  APPLE: {
    SPAWN_POSITION: { x: 150, y: 50 },
    GROUND_POSITION: { x: 150, y: 450 },
    SCALE: 50,
    GRAVITY: 0.5,
    MAX_APPLES: 1,
  },

  // Tree interaction settings
  TREE_INTERACTION: {
    LIGHT_SHAKE_ANGLE: '2deg',
    HEAVY_SHAKE_ANGLE: '5deg',
    SHAKE_DURATION: 300,
    HIGH_FREQUENCY_THRESHOLD: 3, // clicks per second
  },
} as const;
