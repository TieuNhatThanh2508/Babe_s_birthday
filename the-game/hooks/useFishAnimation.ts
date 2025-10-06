import { useState, useRef, useCallback } from 'react';
import { LOGIN_CONFIG } from '@/config/loginConfig';

export function useFishAnimation(initialX: number, initialY: number) {
  const [position, setPosition] = useState({ x: initialX, y: initialY });
  const [isFlashing, setIsFlashing] = useState(false);
  const [isSwimming, setIsSwimming] = useState(false);
  const [swimDirection, setSwimDirection] = useState({ 
    x: Math.random() > 0.5 ? 1 : -1, 
    y: (Math.random() - 0.5) * 2 
  });
  const [swimSpeed, setSwimSpeed] = useState<number>(LOGIN_CONFIG.FISH.SWIM_SPEED_NORMAL);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isDisappeared, setIsDisappeared] = useState(false);
  const [isRotated, setIsRotated] = useState(false);
  const [isDiving, setIsDiving] = useState(false);
  const [targetPosition, setTargetPosition] = useState({ x: 0, y: 0 });
  const [showString, setShowString] = useState(false);
  const [stringConnected, setStringConnected] = useState(false);
  const [fixedStringLength, setFixedStringLength] = useState<number | null>(null);
  const [fixedStringAngle, setFixedStringAngle] = useState<number | null>(null);
  const [isMovingToTarget, setIsMovingToTarget] = useState(false);
  
  const animationFrameRef = useRef<number | null>(null);
  const swimAnimationRef = useRef<number | null>(null);
  const moveAnimationRef = useRef<number | null>(null);

  const startSwimming = useCallback(() => {
    setIsSwimming(true);
    setSwimSpeed(LOGIN_CONFIG.FISH.SWIM_SPEED_FAST);
  }, []);

  const stopSwimming = useCallback(() => {
    setIsSwimming(false);
    setSwimSpeed(LOGIN_CONFIG.FISH.SWIM_SPEED_NORMAL);
  }, []);

  const flash = useCallback(() => {
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), LOGIN_CONFIG.FISH.FLASH_DURATION);
  }, []);

  const moveToTarget = useCallback((target: { x: number; y: number }) => {
    setTargetPosition(target);
    setIsMovingToTarget(true);
  }, []);

  const dive = useCallback(() => {
    setIsDiving(true);
  }, []);

  const disappear = useCallback(() => {
    setIsDisappeared(true);
  }, []);

  const showStringLine = useCallback(() => {
    setShowString(true);
  }, []);

  const connectString = useCallback(() => {
    setStringConnected(true);
  }, []);

  const cleanup = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (swimAnimationRef.current) {
      cancelAnimationFrame(swimAnimationRef.current);
    }
    if (moveAnimationRef.current) {
      cancelAnimationFrame(moveAnimationRef.current);
    }
  }, []);

  return {
    // State
    position,
    isFlashing,
    isSwimming,
    swimDirection,
    swimSpeed,
    isFlipped,
    isDisappeared,
    isRotated,
    isDiving,
    targetPosition,
    showString,
    stringConnected,
    fixedStringLength,
    fixedStringAngle,
    isMovingToTarget,
    
    // Refs
    animationFrameRef,
    swimAnimationRef,
    moveAnimationRef,
    
    // Actions
    setPosition,
    setSwimDirection,
    setSwimSpeed,
    setIsFlipped,
    setIsRotated,
    setFixedStringLength,
    setFixedStringAngle,
    startSwimming,
    stopSwimming,
    flash,
    moveToTarget,
    dive,
    disappear,
    showStringLine,
    connectString,
    cleanup
  };
}
