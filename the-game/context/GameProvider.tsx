"use client";

import { createContext, useContext, useMemo, useState, useCallback } from "react";
import { useGridLayout, PixelPosition } from "@/hooks/useGridLayout";
import { DESKTOP_CONFIG } from "@/config/desktopConfig";
import { WINDOW_CONFIG } from "@/config/windowConfig";
import { APP_CONFIG } from "@/config/appConfig";
import { CONSTANTS } from "@/config/constants";
import { CUTTINGBOARD_CONFIG } from "@/config/cuttingboardConfig";
import { useGameProgress } from "@/hooks/useGameProgress";
import { useGlobalDragSound } from "@/hooks/useGlobalDragSound";

// Window offset between cascading windows
const WINDOW_OFFSET = 30;

export type Win = { id: string; title: string; app: "puzzle" | "memo" | "gallery" | "logout" | "miscellaneous" | "stickers" | "cuttingboard" };
export type IconPosition = { x: number; y: number };
export type GameCtx = {
  windows: Win[];
  openWindow: (app: Win["app"]) => void;
  closeWindow: (id: string) => void;
  closeAllWindows: () => void;
  toggleWindow: (app: Win["app"]) => void;
  iconPositions: Record<string, IconPosition>;
  updateIconPosition: (icon: string, position: IconPosition) => void;
  snapIconToGrid: (icon: string, position: IconPosition) => void;
  windowPositions: Record<string, IconPosition>;
  updateWindowPosition: (windowId: string, position: IconPosition) => void;
  getWindowPosition: (windowId: string) => IconPosition;
  windowZIndexes: Record<string, number>;
  bringWindowToFront: (windowId: string) => void;
  getWindowZIndex: (windowId: string) => number;
  // Window state persistence
  windowStates: Record<string, any>;
  updateWindowState: (windowId: string, state: any) => void;
  getWindowState: (windowId: string) => any;
  // Module icon management
  customIconPaths: Record<string, string>;
  updateModuleIcon: (iconId: string, newPath: string) => void;
  // Window closing sequence
  closeWindowsByZIndex: () => void;
  triggerWindowCloseAnimation: (windowId: string) => void;
  windowsToClose: Set<string>;
  // QR Code display
  showQRCode: boolean;
  qrCodeAnimation: 'shake' | 'bounce' | 'pulse';
  showQRCodeSequence: () => void;
  // Frog message
  frogMessage: string;
  showFrogMessage: boolean;
  setFrogMessage: (message: string) => void;
  setShowFrogMessage: (show: boolean) => void;
  showPasswordSuccessNotification: boolean;
  setShowPasswordSuccessNotification: (show: boolean) => void;
  // Game progress functions
  setWateredSaplingSuccessfully: () => void;
  setShookTreeUntilAppleSpawned: () => void;
  setDraggedAppleToCuttingboard: () => void;
  setCutAppleWithKnife: () => void;
  setClickedApple2: () => void;
  getNextSuggestedAction: () => string;
  flags: any;
};

export const GameContext = createContext<GameCtx | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [windows, setWindows] = useState<Win[]>([]);
  const [windowPositions, setWindowPositions] = useState<Record<string, IconPosition>>({});
  const [windowZIndexes, setWindowZIndexes] = useState<Record<string, number>>({});
  const [maxZIndex, setMaxZIndex] = useState<number>(APP_CONFIG.UI.Z_INDEX.WINDOWS);
  const [windowStates, setWindowStates] = useState<Record<string, any>>({});
  const [customIconPaths, setCustomIconPaths] = useState<Record<string, string>>({});
  
  // Enable global drag sound detection for the entire application
  useGlobalDragSound();
  
  // Game progress tracking
  const { 
    setOpenedTheGameFirstTime, 
    setOpenedStickerFirstTime,
    setChangedAllIconsSuccessfully,
    setWateredSaplingSuccessfully,
    setShookTreeUntilAppleSpawned,
    setDraggedAppleToCuttingboard,
    setCutAppleWithKnife,
    setClickedApple2,
    getNextSuggestedAction,
    flags 
  } = useGameProgress();
  
  // QR Code state
  const [showQRCode, setShowQRCode] = useState(false);
  const [qrCodeAnimation, setQrCodeAnimation] = useState<'shake' | 'bounce' | 'pulse'>('shake');
  
  // Frog message state
  const [frogMessage, setFrogMessage] = useState<string>("");
  const [showFrogMessage, setShowFrogMessage] = useState(false);
  
  // Password success notification state
  const [showPasswordSuccessNotification, setShowPasswordSuccessNotification] = useState(false);
  
  // Window close animation trigger state
  const [windowsToClose, setWindowsToClose] = useState<Set<string>>(new Set());
  
  
  // Grid layout for icon positioning
  const { gridToPixel, snapToGrid, findNearestEmptyPosition } = useGridLayout();
  
  const [iconPositions, setIconPositions] = useState<Record<string, IconPosition>>(() => {
    const initialPositions: Record<string, IconPosition> = {};
    const autoPositions = DESKTOP_CONFIG.getInitialIconPositions();
    
    Object.entries(autoPositions).forEach(([iconName, gridPos]) => {
      initialPositions[iconName] = gridToPixel(gridPos);
    });
    
    return initialPositions;
  });

  const openWindow = (app: Win["app"]) => {
    // Get label from config
    const config = Object.values(DESKTOP_CONFIG.ICON_CONFIGS).find(c => c.app === app);
    const title = config?.label || app;
    
    setWindows((ws) => {
      // Check if window already exists
      const existingWindow = ws.find((w) => w.app === app);
      
      if (existingWindow) {
        // Window exists: bring to front and return existing windows
        setMaxZIndex(prev => prev + 1);
        setWindowZIndexes(prev => ({ ...prev, [existingWindow.id]: maxZIndex + 1 }));
        return ws; // Return existing windows without modification
      }
      
      // Window doesn't exist: create new one
      const newWindow = { id: app, title, app };
      
      // Calculate position for new window
      if (ws.length === 0) {
        // First window: use base position
        const basePosition = WINDOW_CONFIG.getInitialPosition(app);
        setWindowPositions(prev => ({ ...prev, [newWindow.id]: basePosition }));
      } else {
        // Subsequent windows: offset from last window
        const lastWindow = ws[ws.length - 1];
        const lastPosition = windowPositions[lastWindow.id] || WINDOW_CONFIG.getInitialPosition(lastWindow.app);
        const newPosition = { x: lastPosition.x + WINDOW_OFFSET, y: lastPosition.y + WINDOW_OFFSET };
        setWindowPositions(prev => ({ ...prev, [newWindow.id]: newPosition }));
      }
      
      // Set z-index for new window (always on top)
      setMaxZIndex(prev => prev + 1);
      setWindowZIndexes(prev => ({ ...prev, [newWindow.id]: maxZIndex + 1 }));
      
      return [...ws, newWindow];
    });
  };

  const closeWindow = (id: string) => {
    setWindows((ws) => ws.filter((w) => w.id !== id));
    // Note: We keep windowStates, windowPositions, and windowZIndexes for persistence
    // They will be cleaned up when the page is refreshed
  };

  const closeAllWindows = () => {
    setWindows([]);
    // Note: We keep windowStates, windowPositions, and windowZIndexes for persistence
    // They will be cleaned up when the page is refreshed
  };

  const toggleWindow = (app: Win["app"]) => {
    setWindows((ws) => {
      const existingWindow = ws.find((w) => w.app === app);
      
      if (existingWindow) {
        // Window exists: close it
        return ws.filter((w) => w.id !== existingWindow.id);
      } else {
        // Window doesn't exist: open it
        const config = Object.values(DESKTOP_CONFIG.ICON_CONFIGS).find(c => c.app === app);
        const title = config?.label || app;
        const newWindow = { id: app, title, app };
        
        // Track key actions for game progress
        if (app === 'puzzle' && !flags.openedTheGameFirstTime) {
          console.log("Setting openedTheGameFirstTime to true");
          setOpenedTheGameFirstTime();
        }
        if (app === 'miscellaneous' && !flags.openedStickerFirstTime) {
          console.log("Setting openedStickerFirstTime to true");
          setOpenedStickerFirstTime();
        }
        
        // Calculate position for new window
        if (ws.length === 0) {
          // First window: use base position
          const basePosition = WINDOW_CONFIG.getInitialPosition(app);
          setWindowPositions(prev => ({ ...prev, [newWindow.id]: basePosition }));
        } else {
          // Subsequent windows: offset from last window
          const lastWindow = ws[ws.length - 1];
          const lastPosition = windowPositions[lastWindow.id] || WINDOW_CONFIG.getInitialPosition(lastWindow.app);
          const newPosition = { x: lastPosition.x + WINDOW_OFFSET, y: lastPosition.y + WINDOW_OFFSET };
          setWindowPositions(prev => ({ ...prev, [newWindow.id]: newPosition }));
        }
        
        // Set z-index for new window (always on top)
        setMaxZIndex(prev => prev + 1);
        setWindowZIndexes(prev => ({ ...prev, [newWindow.id]: maxZIndex + 1 }));
        
        return [...ws, newWindow];
      }
    });
  };

  const updateIconPosition = (icon: string, position: IconPosition) => {
    setIconPositions(prev => ({ ...prev, [icon]: position }));
  };

  const snapIconToGrid = (icon: string, position: IconPosition) => {
    // Lấy tất cả vị trí hiện tại của các icons khác
    const otherIconPositions = Object.entries(iconPositions)
      .filter(([name]) => name !== icon)
      .map(([, pos]) => pos);
    
    // Tìm vị trí trống gần nhất trên grid
    const snappedPosition = findNearestEmptyPosition(position, otherIconPositions);
    
    setIconPositions(prev => ({ ...prev, [icon]: snappedPosition }));
  };


  const updateWindowPosition = (windowId: string, position: IconPosition) => {
    setWindowPositions(prev => ({ ...prev, [windowId]: position }));
  };

  const getWindowPosition = (windowId: string): IconPosition => {
    return windowPositions[windowId] || { x: 0, y: 0 };
  };

  const bringWindowToFront = (windowId: string) => {
    setMaxZIndex(prev => prev + 1);
    setWindowZIndexes(prev => ({ ...prev, [windowId]: maxZIndex + 1 }));
  };

  const getWindowZIndex = (windowId: string): number => {
    return windowZIndexes[windowId] || maxZIndex;
  };

  // Window state persistence functions
  const updateWindowState = (windowId: string, state: any) => {
    setWindowStates(prev => ({ ...prev, [windowId]: state }));
  };

  const getWindowState = (windowId: string): any => {
    return windowStates[windowId] || {};
  };

  // Helper function to get default icon path
  const getDefaultIconPath = (iconId: string): string => {
    const defaultPaths: Record<string, string> = {
      'desktop-memo': '/icons/desktop/file_11.png',
      'desktop-gallery': '/icons/desktop/book_3.png',
      'desktop-logout': '/icons/desktop/cat_16.png',
      'desktop-miscellaneous': '/icons/desktop/bin_5.png'
    };
    return defaultPaths[iconId] || '';
  };

  // Module icon management functions
  const updateModuleIcon = (iconId: string, newPath: string) => {
    setCustomIconPaths(prev => {
      const newPaths = { ...prev, [iconId]: newPath };
      
      // Check if all 4 desktop icons have been changed
      const desktopIconIds = ['desktop-memo', 'desktop-gallery', 'desktop-logout', 'desktop-miscellaneous'];
      const allIconsChanged = desktopIconIds.every(id => newPaths[id] && newPaths[id] !== getDefaultIconPath(id));
      
      if (allIconsChanged && !flags.changedAllIconsSuccessfully) {
        setChangedAllIconsSuccessfully();
      }
      
      return newPaths;
    });
  };

  // QR Code idle animations
  const startQRCodeIdleAnimations = useCallback(() => {
    const animations: Array<'shake' | 'bounce' | 'pulse'> = ['shake', 'bounce', 'pulse'];
    
    const cycleAnimation = () => {
      const randomAnimation = animations[Math.floor(Math.random() * animations.length)];
      setQrCodeAnimation(randomAnimation);
      
      setTimeout(cycleAnimation, CUTTINGBOARD_CONFIG.ANIMATION.QR_CODE_IDLE_DURATION);
    };
    
    cycleAnimation();
  }, []);

  // Show QR Code sequence
  const showQRCodeSequence = useCallback(() => {
    setShowQRCode(true);
    startQRCodeIdleAnimations();
  }, [startQRCodeIdleAnimations]);

  // Trigger window close animation (like clicking the red close button)
  const triggerWindowCloseAnimation = useCallback((windowId: string) => {
    // Add window to the set of windows that should start closing animation
    setWindowsToClose(prev => new Set(prev).add(windowId));
  }, []);

  // Close windows by z-index (highest to lowest) with animation
  const closeWindowsByZIndex = useCallback(() => {
    // Get all windows sorted by z-index (highest first)
    const sortedWindows = [...windows].sort((a, b) => {
      const zIndexA = windowZIndexes[a.id] || 0;
      const zIndexB = windowZIndexes[b.id] || 0;
      return zIndexB - zIndexA; // Descending order
    });

    // Close windows one by one with proper animation sequence
    sortedWindows.forEach((window, index) => {
      setTimeout(() => {
        // First trigger the closing animation (like clicking the red close button)
        triggerWindowCloseAnimation(window.id);
        
        // Then actually close the window after animation duration
        setTimeout(() => {
          closeWindow(window.id);
        }, 300); // 300ms animation duration (same as handleClose)
      }, index * 200); // 200ms delay between each window
    });

    // Show QR code after all windows are closed (with one more 200ms delay)
    setTimeout(() => {
      showQRCodeSequence();
    }, sortedWindows.length * 200 + 200);
  }, [windows, windowZIndexes, closeWindow, showQRCodeSequence]);

    const value = useMemo(() => ({
    windows,
    openWindow,
    closeWindow,
    closeAllWindows,
    closeWindowsByZIndex,
    toggleWindow,
    iconPositions,
    updateIconPosition,
    snapIconToGrid,
    windowPositions,
    updateWindowPosition,
    getWindowPosition,
    windowZIndexes,
    bringWindowToFront,
    getWindowZIndex,
    windowStates,
    updateWindowState,
    getWindowState,
    customIconPaths,
    updateModuleIcon,
    triggerWindowCloseAnimation,
    windowsToClose,
    showQRCode,
    qrCodeAnimation,
    showQRCodeSequence,
    frogMessage,
    showFrogMessage,
    setFrogMessage,
    setShowFrogMessage,
    showPasswordSuccessNotification,
    setShowPasswordSuccessNotification,
    // Game progress functions
    setWateredSaplingSuccessfully,
    setShookTreeUntilAppleSpawned,
    setDraggedAppleToCuttingboard,
    setCutAppleWithKnife,
    setClickedApple2,
    getNextSuggestedAction,
    flags,
  }), [windows, iconPositions, windowPositions, windowZIndexes, maxZIndex, windowStates, customIconPaths, closeWindowsByZIndex, triggerWindowCloseAnimation, windowsToClose, showQRCode, qrCodeAnimation, showQRCodeSequence, frogMessage, showFrogMessage, showPasswordSuccessNotification, setWateredSaplingSuccessfully, setShookTreeUntilAppleSpawned, setDraggedAppleToCuttingboard, setCutAppleWithKnife, setClickedApple2, getNextSuggestedAction, flags]);
  
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export const useGameContext = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGameContext must be used within <GameProvider>");
  return ctx;
};
