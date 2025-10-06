"use client";

import { useState, useCallback, useEffect } from 'react';

// Game progress flags interface
export interface GameProgressFlags {
  // Desktop actions
  openedTheGameFirstTime: boolean;
  openedStickerFirstTime: boolean;
  changedAllIconsSuccessfully: boolean;
  
  // Puzzle actions
  wateredSaplingSuccessfully: boolean;
  shookTreeUntilAppleSpawned: boolean;
  draggedAppleToCuttingboard: boolean;
  cutAppleWithKnife: boolean;
  clickedApple2: boolean;
}

// Initial state - all flags false
const initialFlags: GameProgressFlags = {
  openedTheGameFirstTime: false,
  openedStickerFirstTime: false,
  changedAllIconsSuccessfully: false,
  wateredSaplingSuccessfully: false,
  shookTreeUntilAppleSpawned: false,
  draggedAppleToCuttingboard: false,
  cutAppleWithKnife: false,
  clickedApple2: false,
};

export function useGameProgress() {
  const [flags, setFlags] = useState<GameProgressFlags>(() => {
    // Always use initial flags (reset on every page load)
    if (typeof window !== 'undefined') {
      // Clear localStorage on every page load to ensure fresh start
      localStorage.removeItem('gameProgressFlags');
      console.log("Cleared localStorage and using initial flags:", initialFlags);
    }
    return initialFlags;
  });

  // Save to localStorage whenever flags change
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('gameProgressFlags', JSON.stringify(flags));
    }
  }, [flags]);

  // Action setters
  const setOpenedTheGameFirstTime = useCallback(() => {
    console.log("setOpenedTheGameFirstTime called, current flags:", flags);
    setFlags(prev => {
      const newFlags = { ...prev, openedTheGameFirstTime: true };
      console.log("setOpenedTheGameFirstTime: new flags:", newFlags);
      return newFlags;
    });
  }, [flags]);

  const setOpenedStickerFirstTime = useCallback(() => {
    setFlags(prev => ({ ...prev, openedStickerFirstTime: true }));
  }, []);

  const setChangedAllIconsSuccessfully = useCallback(() => {
    setFlags(prev => ({ ...prev, changedAllIconsSuccessfully: true }));
  }, []);

  const setWateredSaplingSuccessfully = useCallback(() => {
    setFlags(prev => ({ ...prev, wateredSaplingSuccessfully: true }));
  }, []);

  const setShookTreeUntilAppleSpawned = useCallback(() => {
    setFlags(prev => ({ ...prev, shookTreeUntilAppleSpawned: true }));
  }, []);

  const setDraggedAppleToCuttingboard = useCallback(() => {
    setFlags(prev => ({ ...prev, draggedAppleToCuttingboard: true }));
  }, []);

  const setCutAppleWithKnife = useCallback(() => {
    setFlags(prev => ({ ...prev, cutAppleWithKnife: true }));
  }, []);

  const setClickedApple2 = useCallback(() => {
    setFlags(prev => ({ ...prev, clickedApple2: true }));
  }, []);

  // Utility functions
  const resetProgress = useCallback(() => {
    setFlags(initialFlags);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('gameProgressFlags');
    }
  }, []);

  const getCompletedActionsCount = useCallback(() => {
    return Object.values(flags).filter(Boolean).length;
  }, [flags]);

  const getTotalActionsCount = useCallback(() => {
    return Object.keys(flags).length;
  }, []);

  const isActionCompleted = useCallback((action: keyof GameProgressFlags) => {
    return flags[action];
  }, [flags]);

  const getProgressPercentage = useCallback(() => {
    return Math.round((getCompletedActionsCount() / getTotalActionsCount()) * 100);
  }, [getCompletedActionsCount, getTotalActionsCount]);

  // Get next suggested action based on sequential steps
  const getNextSuggestedAction = useCallback(() => {
    console.log("Current flags state:", flags);
    console.log("openedTheGameFirstTime:", flags.openedTheGameFirstTime);
    console.log("openedStickerFirstTime:", flags.openedStickerFirstTime);
    console.log("changedAllIconsSuccessfully:", flags.changedAllIconsSuccessfully);
    
    // Step 0: Before opening The Game
    if (!flags.openedTheGameFirstTime) {
      console.log("Step 0: Before opening The Game");
      return "Trong The Game có gì hay hay kìa!";
    }
    
    // Step 1: After opening The Game, before opening Miscellaneous
    if (flags.openedTheGameFirstTime && !flags.openedStickerFirstTime) {
      console.log("Step 1: After opening The Game, before opening Miscellaneous");
      return "Miscellaneous, tiếp theo là ở đó...";
    }
    
    // Step 2: After opening Miscellaneous, before changing all icons
    if (flags.openedTheGameFirstTime && flags.openedStickerFirstTime && !flags.changedAllIconsSuccessfully) {
      console.log("Step 2: After opening Miscellaneous, before changing all icons");
      return "Thử thay đổi các icon desktop sang màu em thích xem sao! Có thể có gì đó thú vị?";
    }
    
    // Step 3: After changing all icons, before watering sapling
    if (flags.openedTheGameFirstTime && flags.openedStickerFirstTime && flags.changedAllIconsSuccessfully && !flags.wateredSaplingSuccessfully) {
      console.log("Step 3: After changing all icons, before watering sapling");
      return "Kiểm tra lại The Game thử xem hẹ hẹ.";
    }
    
    // Step 4: After watering sapling, before shaking tree
    if (flags.openedTheGameFirstTime && flags.openedStickerFirstTime && flags.changedAllIconsSuccessfully && flags.wateredSaplingSuccessfully && !flags.shookTreeUntilAppleSpawned) {
      console.log("Step 4: After watering sapling, before shaking tree");
      return "Lắc cái cây xem có gì xảy ra không?";
    }
    
    // Step 5: After shaking tree, before dragging apple
    if (flags.openedTheGameFirstTime && flags.openedStickerFirstTime && flags.changedAllIconsSuccessfully && flags.wateredSaplingSuccessfully && flags.shookTreeUntilAppleSpawned && !flags.draggedAppleToCuttingboard) {
      console.log("Step 5: After shaking tree, before dragging apple");
      return "Cho quả táo lên thớt xem.";
    }
    
    // Step 6: After dragging apple, before cutting apple
    if (flags.openedTheGameFirstTime && flags.openedStickerFirstTime && flags.changedAllIconsSuccessfully && flags.wateredSaplingSuccessfully && flags.shookTreeUntilAppleSpawned && flags.draggedAppleToCuttingboard && !flags.cutAppleWithKnife) {
      console.log("Step 6: After dragging apple, before cutting apple");
      return "gọt táo làm sao?";
    }
    
    // Step 7: After cutting apple, before clicking apple_2
    if (flags.openedTheGameFirstTime && flags.openedStickerFirstTime && flags.changedAllIconsSuccessfully && flags.wateredSaplingSuccessfully && flags.shookTreeUntilAppleSpawned && flags.draggedAppleToCuttingboard && flags.cutAppleWithKnife && !flags.clickedApple2) {
      console.log("Step 7: After cutting apple, before clicking apple_2");
      return "Ăn được rồi á!";
    }
    
    // All steps completed
    return "Tuyệt vời! Bạn đã hoàn thành tất cả! 🏆";
  }, [flags]);

  return {
    // State
    flags,
    
    // Action setters
    setOpenedTheGameFirstTime,
    setOpenedStickerFirstTime,
    setChangedAllIconsSuccessfully,
    setWateredSaplingSuccessfully,
    setShookTreeUntilAppleSpawned,
    setDraggedAppleToCuttingboard,
    setCutAppleWithKnife,
    setClickedApple2,
    
    // Utility functions
    resetProgress,
    getCompletedActionsCount,
    getTotalActionsCount,
    isActionCompleted,
    getProgressPercentage,
    getNextSuggestedAction,
  };
}

// Export a function to reset progress from outside
export const resetGameProgress = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('gameProgressFlags');
    console.log("Game progress reset!");
  }
};
