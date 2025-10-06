/**
 * Custom hook for sound effects
 * Provides easy access to sound functionality in React components
 */

import { useCallback, useEffect, useRef } from 'react';
import { soundManager, playSound, playSoundSequence, setSoundVolume, setSoundMuted, playBGM, stopBGM, getCurrentBGM, setBGMVolume } from '@/lib/sound';

export interface UseSoundOptions {
  volume?: number;
  muted?: boolean;
  preload?: boolean;
}

export function useSound(options: UseSoundOptions = {}) {
  const { volume = 0.7, muted = false, preload = true } = options;
  const isInitialized = useRef(false);

  // Initialize sound system
  useEffect(() => {
    if (!isInitialized.current && preload) {
      soundManager.preloadSounds();
      isInitialized.current = true;
    }
  }, [preload]);

  // Set initial volume and mute state
  useEffect(() => {
    setSoundVolume(volume);
    setSoundMuted(muted);
  }, [volume, muted]);

  // Sound action functions
  const playClick = useCallback(() => {
    playSound('click');
  }, []);

  const playDragStart = useCallback(() => {
    playSound('dragndrop');
  }, []);

  const playDragEnd = useCallback(() => {
    // Optional: different sound for drag end
    playSound('click');
  }, []);

  const playFalling = useCallback(() => {
    playSound('falling');
  }, []);

  const playChop = useCallback(() => {
    playSound('chop');
  }, []);

  const playFlip = useCallback(() => {
    playSound('flip');
  }, []);

  const playFrog = useCallback(() => {
    playSound('frog');
  }, []);

  const playKeyboard = useCallback(() => {
    playSound('keyboard');
  }, []);

  const playTree = useCallback(() => {
    playSound('tree');
  }, []);

  const playWatering = useCallback(() => {
    playSound('watering');
  }, []);

  // Generic sound player
  const playCustomSound = useCallback((actionType: string) => {
    playSound(actionType);
  }, []);

  // Play sound sequence
  const playSequence = useCallback((actionTypes: string[], delay?: number) => {
    playSoundSequence(actionTypes, delay);
  }, []);

  return {
    // Individual sound actions
    playClick,
    playDragStart,
    playDragEnd,
    playFalling,
    playChop,
    playFlip,
    playFrog,
    playKeyboard,
    playTree,
    playWatering,
    
    // Generic functions
    playCustomSound,
    playSequence,
    
    // Volume and mute control
    setVolume: setSoundVolume,
    setMuted: setSoundMuted,
    
    // BGM functions
    playBGM,
    stopBGM,
    getCurrentBGM,
    setBGMVolume,
  };
}

/**
 * Hook specifically for click sounds
 * Automatically plays click sound on element interactions
 */
export function useClickSound() {
  const { playClick } = useSound();

  const handleClick = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    playClick();
  }, [playClick]);

  const handleMouseDown = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    playClick();
  }, [playClick]);

  return {
    handleClick,
    handleMouseDown,
    playClick,
  };
}

/**
 * Hook specifically for drag and drop sounds
 * Provides drag start and end sound effects
 */
export function useDragSound() {
  const { playDragStart, playDragEnd } = useSound();

  const handleDragStart = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    playDragStart();
  }, [playDragStart]);

  const handleDragEnd = useCallback((e?: React.MouseEvent) => {
    e?.preventDefault();
    playDragEnd();
  }, [playDragEnd]);

  return {
    handleDragStart,
    handleDragEnd,
    playDragStart,
    playDragEnd,
  };
}

/**
 * Hook for game-specific sounds
 * Provides sounds for various game actions
 */
export function useGameSounds() {
  const sound = useSound();

  return {
    // Puzzle sounds
    playTreeShake: sound.playTree,
    playAppleFall: sound.playFalling,
    playWatering: sound.playWatering,
    playChop: sound.playChop,
    
    // UI sounds
    playFrogSound: sound.playFrog,
    playKeyboard: sound.playKeyboard,
    playFlip: sound.playFlip,
    
    // Generic
    playClick: sound.playClick,
    playDragStart: sound.playDragStart,
    playDragEnd: sound.playDragEnd,
    
    // Control
    setVolume: sound.setVolume,
    setMuted: sound.setMuted,
  };
}

