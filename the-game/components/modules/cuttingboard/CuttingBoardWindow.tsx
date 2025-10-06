"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useGame } from '@/hooks/useGame';
import { useGameContext } from '@/context/GameProvider';
import { CUTTINGBOARD_CONFIG } from '@/config/cuttingboardConfig';
import { useSound } from '@/hooks/useSound';

interface CuttingBoardWindowProps {
  win: { id: string; title: string; app: string };
  onBeforeClose?: React.MutableRefObject<(() => void) | undefined>;
}

export default function CuttingBoardWindow({ win, onBeforeClose }: CuttingBoardWindowProps) {
  const gameContext = useGame();
  const { getWindowState, updateWindowState, closeWindowsByZIndex } = gameContext;
  const { 
    setCutAppleWithKnife, 
    setClickedApple2,
    flags
  } = useGameContext();
  const { playChop } = useSound();
  const [mode, setMode] = useState<'empty' | 'withApple'>('empty');
  const [appleData, setAppleData] = useState<{
    id: number;
    position: { x: number; y: number };
    scale: number;
    image?: string;
  } | null>(null);

  // Knife drag state
  const [isDraggingKnife, setIsDraggingKnife] = useState(false);
  const [knifePosition, setKnifePosition] = useState<{ x: number; y: number }>(CUTTINGBOARD_CONFIG.KNIFE.SPAWN_POSITION);
  const [knifeOffset, setKnifeOffset] = useState({ x: 0, y: 0 });
  const [isKnifeCutting, setIsKnifeCutting] = useState(false);
  const knifeRef = useRef<HTMLDivElement>(null);
  const knifeAnimationFrameRef = useRef<number | null>(null);

  // Apple drag state
  const [isDraggingApple, setIsDraggingApple] = useState(false);
  const [applePosition, setApplePosition] = useState<{ x: number; y: number }>(CUTTINGBOARD_CONFIG.APPLE.SPAWN_POSITION);
  const [appleOffset, setAppleOffset] = useState({ x: 0, y: 0 });
  const [appleImage, setAppleImage] = useState('/images/Puzzle/apple.png');
  const [isTransformingApple, setIsTransformingApple] = useState(false);
  const appleRef = useRef<HTMLDivElement>(null);
  const appleAnimationFrameRef = useRef<number | null>(null);


  useEffect(() => {
    // Get cutting board state from game context
    const state = getWindowState('cuttingboard');
    if (state) {
      setMode(state.mode || 'empty');
      setAppleData(state.appleData || null);
      
      // Update apple position and image when apple data changes
      if (state.appleData) {
        setApplePosition(state.appleData.position);
        setAppleImage(state.appleData.image || '/images/Puzzle/apple.png');
      }
    }
  }, [getWindowState]);

  // Knife drag handlers
  const handleKnifeMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Calculate offset from current position to mouse position
    const offset = {
      x: e.clientX - knifePosition.x,
      y: e.clientY - knifePosition.y
    };
    
    setKnifeOffset(offset);
    setIsDraggingKnife(true);
  }, [knifePosition]);

  const handleKnifeMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingKnife) return;
    
    if (knifeAnimationFrameRef.current) {
      cancelAnimationFrame(knifeAnimationFrameRef.current);
    }
    
    knifeAnimationFrameRef.current = requestAnimationFrame(() => {
      const newX = e.clientX - knifeOffset.x;
      const newY = e.clientY - knifeOffset.y;
      
      setKnifePosition({ x: newX, y: newY });
    });
  }, [isDraggingKnife, knifeOffset]);

  const handleKnifeMouseUp = useCallback(() => {
    setIsDraggingKnife(false);
    
    if (knifeAnimationFrameRef.current) {
      cancelAnimationFrame(knifeAnimationFrameRef.current);
      knifeAnimationFrameRef.current = null;
    }

    // Check collision with apple when knife is dropped
    if (mode === 'withApple' && appleRef.current && knifeRef.current) {
      const knifeRect = knifeRef.current.getBoundingClientRect();
      const appleRect = appleRef.current.getBoundingClientRect();
      
      // Check collision
      const isColliding = !(
        knifeRect.right < appleRect.left ||
        knifeRect.left > appleRect.right ||
        knifeRect.bottom < appleRect.top ||
        knifeRect.top > appleRect.bottom
      );
      
      if (isColliding && !isTransformingApple) {
        // Play chop sound
        playChop();
        
        // Start knife cutting animation
        setIsKnifeCutting(true);
        
        // Start apple transformation animation
        setIsTransformingApple(true);
        
        // Reset knife cutting animation after cut duration
        setTimeout(() => {
          setIsKnifeCutting(false);
        }, CUTTINGBOARD_CONFIG.ANIMATION.KNIFE_CUT_DURATION);
        
        // Change apple image after knife cut animation
        setTimeout(() => {
          setAppleImage('/images/Puzzle/apple_2.png');
          
          // Update apple data in game context
          const newAppleData = {
            id: appleData?.id || 0,
            position: appleData?.position || CUTTINGBOARD_CONFIG.APPLE.SPAWN_POSITION,
            scale: appleData?.scale || CUTTINGBOARD_CONFIG.APPLE.SCALE,
            image: '/images/Puzzle/apple_2.png'
          };
          setAppleData(newAppleData);
          
          // Update window state
          updateWindowState('cuttingboard', { 
            mode: 'withApple', 
            appleData: newAppleData 
          });
          
          // Track apple cut with knife
          if (!flags.cutAppleWithKnife) {
            setCutAppleWithKnife();
          }
          
          // Reset transformation state
          setTimeout(() => {
            setIsTransformingApple(false);
          }, CUTTINGBOARD_CONFIG.ANIMATION.APPLE_TRANSFORM_DURATION);
        }, CUTTINGBOARD_CONFIG.ANIMATION.KNIFE_CUT_DURATION + 100);
      }
    }
  }, [mode, appleData, isTransformingApple, updateWindowState]);

  // Apple drag handlers
  const handleAppleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Calculate offset from current position to mouse position
    const offset = {
      x: e.clientX - applePosition.x,
      y: e.clientY - applePosition.y
    };
    
    setAppleOffset(offset);
    setIsDraggingApple(true);
  }, [applePosition]);

  const handleAppleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingApple) return;
    
    if (appleAnimationFrameRef.current) {
      cancelAnimationFrame(appleAnimationFrameRef.current);
    }
    
    appleAnimationFrameRef.current = requestAnimationFrame(() => {
      const newX = e.clientX - appleOffset.x;
      const newY = e.clientY - appleOffset.y;
      
      setApplePosition({ x: newX, y: newY });
    });
  }, [isDraggingApple, appleOffset]);

  const handleAppleMouseUp = useCallback(() => {
    setIsDraggingApple(false);
    
    if (appleAnimationFrameRef.current) {
      cancelAnimationFrame(appleAnimationFrameRef.current);
      appleAnimationFrameRef.current = null;
    }
  }, []);

  // Handle apple click for window closing sequence
  const handleAppleClick = useCallback(() => {
    // Only trigger if apple is apple_2 (transformed)
    if (appleImage === '/images/Puzzle/apple_2.png') {
      // Track apple_2 clicked
      if (!flags.clickedApple2) {
        setClickedApple2();
      }
      closeWindowsByZIndex();
    }
  }, [appleImage, closeWindowsByZIndex, flags.clickedApple2, setClickedApple2]);


  // Global mouse event listeners for knife dragging
  useEffect(() => {
    if (isDraggingKnife) {
      document.addEventListener('mousemove', handleKnifeMouseMove);
      document.addEventListener('mouseup', handleKnifeMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleKnifeMouseMove);
        document.removeEventListener('mouseup', handleKnifeMouseUp);
      };
    }
  }, [isDraggingKnife, handleKnifeMouseMove, handleKnifeMouseUp]);

  // Global mouse event listeners for apple dragging
  useEffect(() => {
    if (isDraggingApple) {
      document.addEventListener('mousemove', handleAppleMouseMove);
      document.addEventListener('mouseup', handleAppleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleAppleMouseMove);
        document.removeEventListener('mouseup', handleAppleMouseUp);
      };
    }
  }, [isDraggingApple, handleAppleMouseMove, handleAppleMouseUp]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (knifeAnimationFrameRef.current) {
        cancelAnimationFrame(knifeAnimationFrameRef.current);
      }
      if (appleAnimationFrameRef.current) {
        cancelAnimationFrame(appleAnimationFrameRef.current);
      }
    };
  }, []);

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: CUTTINGBOARD_CONFIG.WINDOW.BACKGROUND_COLOR
      }}
    >
      {/* Cutting Board Background */}
      <div
        style={{
          position: 'absolute',
          top: `${CUTTINGBOARD_CONFIG.BACKGROUND.POSITION.y}px`,
          left: `${CUTTINGBOARD_CONFIG.BACKGROUND.POSITION.x}px`,
          width: `${CUTTINGBOARD_CONFIG.BACKGROUND.SIZE.width}px`,
          height: `${CUTTINGBOARD_CONFIG.BACKGROUND.SIZE.height}px`,
          backgroundImage: 'url("/images/Puzzle/cuttingboard.png")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          transform: `rotate(${CUTTINGBOARD_CONFIG.BACKGROUND.ROTATION}deg)`,
          opacity: CUTTINGBOARD_CONFIG.BACKGROUND.OPACITY
        }}
      />

      {/* Apple (when mode is withApple) - Interactive */}
      {mode === 'withApple' && appleData && (
        <div
          ref={appleRef}
          style={{
            position: 'absolute',
            left: `${applePosition.x}px`,
            top: `${applePosition.y}px`,
            width: `${CUTTINGBOARD_CONFIG.APPLE.SCALE}px`,
            height: `${CUTTINGBOARD_CONFIG.APPLE.SCALE}px`,
            cursor: isDraggingApple ? 'grabbing' : 'grab',
            zIndex: CUTTINGBOARD_CONFIG.APPLE.Z_INDEX,
            transition: isDraggingApple ? 'none' : 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
            filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))',
            userSelect: 'none'
          }}
          onMouseDown={handleAppleMouseDown}
          onClick={handleAppleClick}
        >
          <img
            src={appleImage}
            alt="Apple"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              pointerEvents: 'none',
              transition: isTransformingApple 
                ? `all ${CUTTINGBOARD_CONFIG.ANIMATION.APPLE_TRANSFORM_DURATION}ms ${CUTTINGBOARD_CONFIG.ANIMATION.APPLE_TRANSFORM_EASING}`
                : 'none',
              transform: isTransformingApple ? 'scale(1.1) rotate(5deg)' : 'scale(1) rotate(0deg)',
            }}
            draggable={false}
          />
        </div>
      )}

      {/* Knife Icon - Interactive */}
      <div
        ref={knifeRef}
        style={{
          position: 'absolute',
          left: `${knifePosition.x}px`,
          top: `${knifePosition.y}px`,
          width: `${CUTTINGBOARD_CONFIG.KNIFE.SCALE}px`,
          height: `${CUTTINGBOARD_CONFIG.KNIFE.SCALE}px`,
          cursor: isDraggingKnife ? 'grabbing' : 'grab',
          zIndex: CUTTINGBOARD_CONFIG.KNIFE.Z_INDEX,
          transform: (() => {
            const baseRotation = CUTTINGBOARD_CONFIG.KNIFE.ROTATION;
            const cuttingRotation = isKnifeCutting 
              ? baseRotation + CUTTINGBOARD_CONFIG.ANIMATION.KNIFE_CUT_ANGLE 
              : baseRotation;
            return `rotate(${cuttingRotation}deg)`;
          })(),
          transition: (() => {
            if (isDraggingKnife) return 'none';
            if (isKnifeCutting) {
              return `transform ${CUTTINGBOARD_CONFIG.ANIMATION.KNIFE_CUT_DURATION}ms ${CUTTINGBOARD_CONFIG.ANIMATION.KNIFE_CUT_EASING}`;
            }
            return 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)';
          })(),
          filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))',
          userSelect: 'none'
        }}
        onMouseDown={handleKnifeMouseDown}
      >
        <img
          src="/images/Puzzle/knife.png"
          alt="Knife"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            pointerEvents: 'none'
          }}
          draggable={false}
        />
      </div>

    </div>
  );
}
