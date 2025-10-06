// Naming Conventions - Standardized naming patterns
export const NAMING_CONVENTIONS = {
  // File naming patterns
  FILES: {
    COMPONENTS: {
      PATTERN: 'PascalCase',
      EXAMPLES: ['LoginPage.tsx', 'Icon.tsx', 'WindowFrame.tsx'],
      SUFFIX: '.tsx',
    },
    HOOKS: {
      PATTERN: 'camelCase with use prefix',
      EXAMPLES: ['useGame.ts', 'useGridLayout.ts', 'usePerformance.ts'],
      SUFFIX: '.ts',
    },
    UTILS: {
      PATTERN: 'camelCase',
      EXAMPLES: ['performance.ts', 'format.ts'],
      SUFFIX: '.ts',
    },
    CONFIG: {
      PATTERN: 'camelCase with Config suffix',
      EXAMPLES: ['desktopConfig.ts', 'loginConfig.ts', 'appConfig.ts'],
      SUFFIX: '.ts',
    },
    TYPES: {
      PATTERN: 'camelCase with Types suffix',
      EXAMPLES: ['gameTypes.ts', 'windowTypes.ts'],
      SUFFIX: '.ts',
    },
  },

  // Variable naming patterns
  VARIABLES: {
    CONSTANTS: {
      PATTERN: 'UPPER_SNAKE_CASE',
      EXAMPLES: ['WINDOW_OFFSET', 'MAX_Z_INDEX', 'DEFAULT_SIZE'],
    },
    FUNCTIONS: {
      PATTERN: 'camelCase with descriptive verb',
      EXAMPLES: ['handleClick', 'updatePosition', 'bringToFront'],
    },
    COMPONENTS: {
      PATTERN: 'PascalCase',
      EXAMPLES: ['LoginPage', 'Icon', 'WindowFrame'],
    },
    HOOKS: {
      PATTERN: 'camelCase with use prefix',
      EXAMPLES: ['useGame', 'useGridLayout', 'usePerformance'],
    },
    PROPS: {
      PATTERN: 'camelCase with descriptive name',
      EXAMPLES: ['onClick', 'isSelected', 'windowId'],
    },
    STATE: {
      PATTERN: 'camelCase with descriptive name',
      EXAMPLES: ['isDragging', 'selectedIcon', 'windowPositions'],
    },
    REFS: {
      PATTERN: 'camelCase with Ref suffix',
      EXAMPLES: ['containerRef', 'animationRef', 'timeoutRef'],
    },
  },

  // CSS class naming patterns
  CSS: {
    COMPONENTS: {
      PATTERN: 'kebab-case with component prefix',
      EXAMPLES: ['desktop-icon', 'window-frame', 'login-page'],
    },
    STATES: {
      PATTERN: 'kebab-case with state prefix',
      EXAMPLES: ['is-selected', 'is-dragging', 'is-loading'],
    },
    MODIFIERS: {
      PATTERN: 'kebab-case with modifier prefix',
      EXAMPLES: ['size-large', 'color-primary', 'theme-dark'],
    },
  },

  // Event handler naming patterns
  EVENTS: {
    MOUSE: {
      PATTERN: 'handle + MouseEvent + Action',
      EXAMPLES: ['handleMouseDown', 'handleMouseMove', 'handleMouseUp'],
    },
    CLICK: {
      PATTERN: 'handle + Click + Target',
      EXAMPLES: ['handleClick', 'handleIconClick', 'handleButtonClick'],
    },
    DRAG: {
      PATTERN: 'handle + Drag + Action',
      EXAMPLES: ['handleDragStart', 'handleDragMove', 'handleDragEnd'],
    },
    RESIZE: {
      PATTERN: 'handle + Resize + Action',
      EXAMPLES: ['handleResizeStart', 'handleResizeMove', 'handleResizeEnd'],
    },
    FORM: {
      PATTERN: 'handle + Form + Action',
      EXAMPLES: ['handleSubmit', 'handleInputChange', 'handleValidation'],
    },
  },

  // API naming patterns
  API: {
    ENDPOINTS: {
      PATTERN: 'kebab-case with RESTful verbs',
      EXAMPLES: ['/api/game-state', '/api/user-preferences', '/api/window-positions'],
    },
    METHODS: {
      PATTERN: 'camelCase with action verb',
      EXAMPLES: ['getGameState', 'updateUserPreferences', 'saveWindowPositions'],
    },
  },

  // Error naming patterns
  ERRORS: {
    PATTERN: 'PascalCase with Error suffix',
    EXAMPLES: ['ValidationError', 'NetworkError', 'GameStateError'],
  },

  // Type naming patterns
  TYPES: {
    INTERFACES: {
      PATTERN: 'PascalCase with descriptive name',
      EXAMPLES: ['GameState', 'WindowProps', 'IconConfig'],
    },
    ENUMS: {
      PATTERN: 'PascalCase with descriptive name',
      EXAMPLES: ['GamePhase', 'WindowType', 'IconState'],
    },
    UNIONS: {
      PATTERN: 'PascalCase with descriptive name',
      EXAMPLES: ['AppType', 'WindowSize', 'IconPosition'],
    },
  },
} as const;

// Validation functions
export const validateNaming = {
  // Check if variable name follows camelCase
  isCamelCase: (name: string): boolean => {
    return /^[a-z][a-zA-Z0-9]*$/.test(name);
  },

  // Check if constant name follows UPPER_SNAKE_CASE
  isUpperSnakeCase: (name: string): boolean => {
    return /^[A-Z][A-Z0-9_]*$/.test(name);
  },

  // Check if component name follows PascalCase
  isPascalCase: (name: string): boolean => {
    return /^[A-Z][a-zA-Z0-9]*$/.test(name);
  },

  // Check if CSS class follows kebab-case
  isKebabCase: (name: string): boolean => {
    return /^[a-z][a-z0-9-]*$/.test(name);
  },

  // Check if hook name follows use prefix
  isHookName: (name: string): boolean => {
    return /^use[A-Z][a-zA-Z0-9]*$/.test(name);
  },

  // Check if event handler follows handle prefix
  isEventHandler: (name: string): boolean => {
    return /^handle[A-Z][a-zA-Z0-9]*$/.test(name);
  },
};

// Naming suggestions
export const getNamingSuggestions = {
  // Suggest better name for variable
  suggestVariableName: (currentName: string, type: 'function' | 'component' | 'hook' | 'constant'): string => {
    switch (type) {
      case 'function':
        return currentName.replace(/^[a-z]/, (char) => char.toUpperCase());
      case 'component':
        return currentName.replace(/^[a-z]/, (char) => char.toUpperCase());
      case 'hook':
        return currentName.startsWith('use') ? currentName : `use${currentName.replace(/^[a-z]/, (char) => char.toUpperCase())}`;
      case 'constant':
        return currentName.toUpperCase().replace(/[^A-Z0-9]/g, '_');
      default:
        return currentName;
    }
  },

  // Suggest better name for CSS class
  suggestCSSClassName: (componentName: string, modifier?: string): string => {
    const baseName = componentName.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '');
    return modifier ? `${baseName}--${modifier}` : baseName;
  },
};
