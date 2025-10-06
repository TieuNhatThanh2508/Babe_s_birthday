// Login Configuration
export const LOGIN_CONFIG = {
  // Background Music
  BGM: {
    FISH_BGM_VOLUME: 0.3, // Volume for fish background music
  },

  // Animation timing
  ANIMATION: {
    TEXT_FADE_DURATION: 1000,
    FISH_GATHER_DURATION: 2000,
    FISH_DIVE_DURATION: 1000,
    STRINGS_APPEAR_DURATION: 1500,
    STRINGS_CONNECT_DURATION: 1000,
    FISH_EXIT_DURATION: 2000,
    FORM_EXIT_DURATION: 1000,
    WATER_DRAIN_DURATION: 3000,
    LOGIN_SUCCESS_DELAY: 1000,
    CLEANUP_DELAY: 500,
  },

  // Fish behavior
  FISH: {
    COUNT: 8,
    SIZE: 80,
    SWIM_SPEED_NORMAL: 0.05,
    SWIM_SPEED_FAST: 0.3,
    FLASH_DURATION: 500,
    SPEED_RESET_DELAY: 2000,
    STRING_LENGTH_MULTIPLIER: 1.0,
    POSITION_RANGE: {
      X_MIN: 15,
      X_MAX: 85,
      Y_MIN: 25,
      Y_MAX: 75,
    },
    GATHER_AREA: {
      FORM_BOTTOM: 45,
      GAP: 15,
      WIDTH: 35,
      HEIGHT: 15,
      CENTER_OFFSET: 32.5,
    },
  },

  // Bubble settings
  BUBBLE: {
    COUNT: 4,
    GENERATION_INTERVAL: 15000,
    DELAY_RANGE: 3,
  },

  // Water animation
  WATER: {
    INITIAL_LEVEL: 100,
    FINAL_LEVEL: 35,
    WAVE_HEIGHT: 30,
    WAVE_AMPLITUDE: 20,
    WAVE_SPEED: 0.2,
    WAVE_POINTS: 4,
  },

  // Form settings
  FORM: {
    AUTO_DESELECT_DELAY: 5000,
    WRONG_ANSWER_RESET_DELAY: 3000,
  },

  // Correct answer
  CORRECT_ANSWER: "Yêu Em Vô Cùng",

  // Fish answers
  FISH_ANSWERS: [
    "Yêu Em Vô Cùng",
    "Đô Như Lực Sĩ",
    "Đẹp Trai Vô Đối",
    "Giàu Sú Sù Sụ",
    "Thông Minh",
    "Tồi Tệ",
    "Vô Tâm",
    "Mất Rạy",
    "Láo Toét"
  ],

  // Fish wrong answer messages
  FISH_WRONG_MESSAGES: {
    "Đô Như Lực Sĩ": "Mừng là em nghĩ vậy XD",
    "Đẹp Trai Vô Đối": "Đẹp trai thật nhưng ngoài ra còn...?",
    "Giàu Sú Sù Sụ": "Sắp, tin anh, sắp giàu rồi :))",
    "Thông Minh": "Rõ là thông minh mới quen được em! nhưng chưa phải.",
    "Tồi Tệ": "Ừ thì anh tồi :((((",
    "Vô Tâm": "Làm gì có, anh yêu bé đến vậy mà...",
    "Mất Rạy": "Tôi nhắc em.",
    "Láo Toét": "Đúng, nhưng chưa đủ đâu!"
  },

  // Success messages
  SUCCESS_MESSAGES: {
    MAIN_TEXT: "Chính xác! Là Yêu Em đó",
    SUB_TEXT: "Chờ chút nhé...",
    FALLBACK_WRONG: "",
    FALLBACK_SUB: ""
  },

  // Animation phases
  PHASES: {
    IDLE: 'idle' as const,
    TEXT_FADE: 'text-fade' as const,
    FISH_GATHER: 'fish-gather' as const,
    FISH_DIVE: 'fish-dive' as const,
    STRINGS_APPEAR: 'strings-appear' as const,
    STRINGS_CONNECT: 'strings-connect' as const,
    FISH_EXIT: 'fish-exit' as const,
    FORM_EXIT: 'form-exit' as const,
    WATER_DRAIN: 'water-drain' as const,
    LOGIN_SUCCESS: 'login-success' as const,
  },

  // Steps
  STEPS: {
    TEXT_FADE: 1,
    FISH_GATHER: 2,
    FISH_DIVE: 3,
    STRINGS_APPEAR: 4,
    STRINGS_CONNECT: 5,
    FISH_EXIT: 6,
    FORM_EXIT: 7,
    WATER_DRAIN: 8,
    LOGIN_SUCCESS: 9,
  },
} as const;
