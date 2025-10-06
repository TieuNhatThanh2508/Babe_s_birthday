"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useIconDetector } from '@/hooks/useIconDetector';
import { PUZZLE_CONFIG } from '@/config/puzzleConfig';
import { CUTTINGBOARD_CONFIG } from '@/config/cuttingboardConfig';
import { useGame } from '@/hooks/useGame';
import { useGameContext } from '@/context/GameProvider';
import { useSound } from '@/hooks/useSound';

interface PuzzleWindowProps {
  win: { id: string; title: string; app: string };
  onBeforeClose?: React.MutableRefObject<(() => void) | undefined>;
}

export default function PuzzleWindow({ win, onBeforeClose }: PuzzleWindowProps) {
  const [password, setPassword] = useState(['', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { shouldShowWateringCan } = useIconDetector();
  const { openWindow, updateWindowState, getWindowState } = useGame();
  const { 
    setFrogMessage, 
    setShowFrogMessage, 
    setShowPasswordSuccessNotification,
    setWateredSaplingSuccessfully, 
    setShookTreeUntilAppleSpawned,
    setDraggedAppleToCuttingboard,
    flags
  } = useGameContext();
  const { playWatering, playTree, playKeyboard } = useSound();
  
  // Watering can drag state
  const [isDraggingWateringCan, setIsDraggingWateringCan] = useState(false);
  const [wateringCanPosition, setWateringCanPosition] = useState({ x: 350, y: 100 });
  const [wateringCanOffset, setWateringCanOffset] = useState({ x: 0, y: 0 });
  const [showWateringCan, setShowWateringCan] = useState(false);
  const wateringCanRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Cuttingboard state
  const [showCuttingboard, setShowCuttingboard] = useState(false);
  const [cuttingboardPosition, setCuttingboardPosition] = useState({ x: 350, y: 200 });
  const [cuttingboardWindowMode, setCuttingboardWindowMode] = useState<'empty' | 'withApple'>('empty');
  const [cuttingboardApple, setCuttingboardApple] = useState<{
    id: number;
    position: { x: number; y: number };
    scale: number;
  } | null>(null);
  
  // Sapling to tree transformation
  const [isTransforming, setIsTransforming] = useState(false);
  const [showTree, setShowTree] = useState(false);
  const [wateringCanTilted, setWateringCanTilted] = useState(false);
  const [canWater, setCanWater] = useState(true);
  const [animationPhase, setAnimationPhase] = useState<'idle' | 'shrinking' | 'swapping' | 'growing' | 'overshoot' | 'settle'>('idle');
  const saplingRef = useRef<HTMLDivElement>(null);

  // Tree interaction and apple spawning
  const [treeShakeIntensity, setTreeShakeIntensity] = useState<'none' | 'light' | 'heavy'>('none');
  const [clickTiming, setClickTiming] = useState<number[]>([]);
  const [apples, setApples] = useState<Array<{
    id: number;
    position: { x: number; y: number };
    scale: number;
    isDragging: boolean;
    dragOffset: { x: number; y: number };
    isFalling: boolean;
    velocity: { x: number; y: number };
    image: string;
  }>>([]);
  const [appleIdCounter, setAppleIdCounter] = useState(0);
  
  // Password success states
  const frogMessageTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Show watering can and cuttingboard when notification appears
  useEffect(() => {
    if (shouldShowWateringCan && !showWateringCan) {
      // Delay to sync with notification
      setTimeout(() => {
        setShowWateringCan(true);
        setShowCuttingboard(true);
      }, 500);
    }
  }, [shouldShowWateringCan, showWateringCan]);

  // Listen for apple transformation updates from cutting board
  useEffect(() => {
    const state = getWindowState('cuttingboard');
    if (state && state.appleData && state.appleData.image) {
      // Update the corresponding apple in puzzle window
      setApples(prev => prev.map(apple => 
        apple.id === state.appleData.id 
          ? { ...apple, image: state.appleData.image }
          : apple
      ));
    }
  }, [getWindowState]);

  // Watering can drag handlers
  const handleWateringCanMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Calculate offset from current position to mouse position
    const offset = {
      x: e.clientX - wateringCanPosition.x,
      y: e.clientY - wateringCanPosition.y
    };
    
    setWateringCanOffset(offset);
    setIsDraggingWateringCan(true);
  }, [wateringCanPosition]);

  const handleWateringCanMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingWateringCan) return;
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    animationFrameRef.current = requestAnimationFrame(() => {
      const newX = e.clientX - wateringCanOffset.x;
      const newY = e.clientY - wateringCanOffset.y;
      
      setWateringCanPosition({ x: newX, y: newY });
    });
  }, [isDraggingWateringCan, wateringCanOffset]);

  const handleWateringCanMouseUp = useCallback(() => {
    setIsDraggingWateringCan(false);
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    // Check if watering can is dropped on sapling (only if not already transforming and can water)
    if (wateringCanRef.current && saplingRef.current && !isTransforming && canWater) {
      const wateringCanRect = wateringCanRef.current.getBoundingClientRect();
      const saplingRect = saplingRef.current.getBoundingClientRect();
      
      // Check collision
      const isColliding = !(
        wateringCanRect.right < saplingRect.left ||
        wateringCanRect.left > saplingRect.right ||
        wateringCanRect.bottom < saplingRect.top ||
        wateringCanRect.top > saplingRect.bottom
      );
      
      if (isColliding) {
        // Play watering sound
        playWatering();
        // Start animation sequence
        startWateringSequence();
      }
    }
  }, [isTransforming, canWater]);

  const startWateringSequence = useCallback(() => {
    // Prevent multiple simultaneous animations
    if (isTransforming || !canWater) return;
    
    // Disable watering during animation
    setCanWater(false);
    
    // Step 1: Tilt watering can 45 degrees to the left (keep current position)
    setWateringCanTilted(true);
    
    // Step 2: After tilt animation, start new transformation sequence
    setTimeout(() => {
      setIsTransforming(true);
      setAnimationPhase('shrinking');
      
      // Step 3: Shrink sapling to minimum size (800ms)
      setTimeout(() => {
        setAnimationPhase('swapping');
        setShowTree(true); // Swap to tree image
        
        // Step 4: Start growing tree (800ms)
        setTimeout(() => {
          setAnimationPhase('growing');
          
          // Step 5: Overshoot effect (200ms)
          setTimeout(() => {
            setAnimationPhase('overshoot');
            
            // Step 6: Settle to final size (200ms)
            setTimeout(() => {
              setAnimationPhase('settle');
              
              // Step 7: Complete animation and reset
              setTimeout(() => {
                setIsTransforming(false);
                setAnimationPhase('idle');
                setWateringCanTilted(false);
                
                // Reset watering can to original position
                setWateringCanPosition({ x: 350, y: 100 });
                
                // Re-enable watering after a short delay
                setTimeout(() => {
                  setCanWater(true);
                }, 500);
                
                // Track watering sapling success
                if (!flags.wateredSaplingSuccessfully) {
                  setWateredSaplingSuccessfully();
                }
              }, 200); // Settle duration
            }, 200); // Overshoot duration
          }, 800); // Growing duration
        }, 50); // Small delay for image swap
      }, 800); // Shrinking duration
    }, 400); // Tilt animation duration
  }, [isTransforming, canWater]);

  // Tree click handling and shake animation
  const calculateClickFrequency = useCallback(() => {
    const now = Date.now();
    const recentClicks = clickTiming.filter(time => now - time < 1000); // Last 1 second
    return recentClicks.length;
  }, [clickTiming]);

  const handleTreeClick = useCallback((e: React.MouseEvent) => {
    if (!showTree || isTransforming) return;
    
    // Prevent default behavior and stop event propagation to avoid global click sound
    e.preventDefault();
    e.stopPropagation();
    
    // Play tree sound instead of default click sound
    playTree();
    
    const now = Date.now();
    const newClickTiming = [...clickTiming, now].filter(time => now - time < 2000); // Keep last 2 seconds
    setClickTiming(newClickTiming);
    
    const frequency = calculateClickFrequency();
    
    if (frequency >= PUZZLE_CONFIG.TREE_INTERACTION.HIGH_FREQUENCY_THRESHOLD) {
      // High frequency - heavy shake and spawn apple
      setTreeShakeIntensity('heavy');
      spawnApple();
    } else {
      // Low frequency - light shake
      setTreeShakeIntensity('light');
    }
    
    // Reset shake after animation
    setTimeout(() => {
      setTreeShakeIntensity('none');
    }, PUZZLE_CONFIG.TREE_INTERACTION.SHAKE_DURATION);
  }, [showTree, isTransforming, clickTiming, calculateClickFrequency, playTree]);

  const spawnApple = useCallback(() => {
    // Check if there's already an apple (only allow 1 apple at a time)
    if (apples.length >= PUZZLE_CONFIG.APPLE.MAX_APPLES) return;
    
    const newApple = {
      id: appleIdCounter,
      position: PUZZLE_CONFIG.APPLE.SPAWN_POSITION,
      scale: PUZZLE_CONFIG.APPLE.SCALE,
      isDragging: false,
      dragOffset: { x: 0, y: 0 },
      isFalling: true,
      velocity: { x: 0, y: 0 },
      image: '/images/Puzzle/apple.png'
    };
    
    setApples(prev => [...prev, newApple]);
    setAppleIdCounter(prev => prev + 1);
    
    // Track tree shake until apple spawned
    if (!flags.shookTreeUntilAppleSpawned) {
      setShookTreeUntilAppleSpawned();
    }
  }, [appleIdCounter, apples.length]);

  // Apple falling animation with gravity
  useEffect(() => {
    const updateApples = () => {
      setApples(prevApples => 
        prevApples.map(apple => {
          if (!apple.isFalling || apple.isDragging) return apple;
          
          const gravity = PUZZLE_CONFIG.APPLE.GRAVITY;
          const newVelocity = {
            x: apple.velocity.x,
            y: apple.velocity.y + gravity
          };
          
          const newPosition = {
            x: apple.position.x + newVelocity.x,
            y: apple.position.y + newVelocity.y
          };
          
          // Ground collision (tree base at configured position)
          if (newPosition.y >= PUZZLE_CONFIG.APPLE.GROUND_POSITION.y) {
            return {
              ...apple,
              position: PUZZLE_CONFIG.APPLE.GROUND_POSITION,
              velocity: { x: 0, y: 0 },
              isFalling: false
            };
          }
          
          return {
            ...apple,
            position: newPosition,
            velocity: newVelocity
          };
        })
      );
    };
    
    const interval = setInterval(updateApples, 16); // ~60fps
    return () => clearInterval(interval);
  }, []);

  // Apple drag handlers
  const handleAppleMouseDown = useCallback((e: React.MouseEvent, appleId: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    const apple = apples.find(a => a.id === appleId);
    if (!apple) return;
    
    const offset = {
      x: e.clientX - apple.position.x,
      y: e.clientY - apple.position.y
    };
    
    setApples(prev => prev.map(a => 
      a.id === appleId 
        ? { ...a, isDragging: true, dragOffset: offset, isFalling: false }
        : a
    ));
  }, [apples]);

  const handleAppleMouseMove = useCallback((e: MouseEvent) => {
    const draggingApple = apples.find(a => a.isDragging);
    if (!draggingApple) return;
    
    const newPosition = {
      x: e.clientX - draggingApple.dragOffset.x,
      y: e.clientY - draggingApple.dragOffset.y
    };
    
    setApples(prev => prev.map(a => 
      a.id === draggingApple.id 
        ? { ...a, position: newPosition }
        : a
    ));
  }, [apples]);

  // Apple drag to cutting board collision detection
  const handleAppleDragToCuttingboard = useCallback((apple: any) => {
    if (!showCuttingboard) return false;
    
    const cuttingboardRect = {
      left: cuttingboardPosition.x,
      right: cuttingboardPosition.x + 80,
      top: cuttingboardPosition.y,
      bottom: cuttingboardPosition.y + 80
    };
    
    const appleRect = {
      left: apple.position.x,
      right: apple.position.x + apple.scale,
      top: apple.position.y,
      bottom: apple.position.y + apple.scale
    };
    
    // Check collision
    const isColliding = !(
      appleRect.right < cuttingboardRect.left ||
      appleRect.left > cuttingboardRect.right ||
      appleRect.bottom < cuttingboardRect.top ||
      appleRect.top > cuttingboardRect.bottom
    );
    
    if (isColliding) {
      const appleData = {
        id: apple.id,
        position: CUTTINGBOARD_CONFIG.APPLE.SPAWN_POSITION,
        scale: CUTTINGBOARD_CONFIG.APPLE.SCALE,
        image: apple.image
      };
      setCuttingboardWindowMode('withApple');
      setCuttingboardApple(appleData);
      updateWindowState('cuttingboard', { mode: 'withApple', appleData });
      openWindow('cuttingboard');
      
      // Track apple dragged to cuttingboard
      if (!flags.draggedAppleToCuttingboard) {
        setDraggedAppleToCuttingboard();
      }
      
      return true;
    }
    
    return false;
  }, [showCuttingboard, cuttingboardPosition, openWindow, updateWindowState]);

  const handleAppleMouseUp = useCallback(() => {
    setApples(prev => prev.map(a => 
      a.isDragging 
        ? { ...a, isDragging: false, dragOffset: { x: 0, y: 0 } }
        : a
    ));
  }, []);

  // Global mouse event listeners for apple dragging
  useEffect(() => {
    const hasDraggingApple = apples.some(a => a.isDragging);
    if (hasDraggingApple) {
      const handleMouseUp = () => {
        const draggingApple = apples.find(a => a.isDragging);
        
        setApples(prev => prev.map(a => 
          a.isDragging 
            ? { ...a, isDragging: false, dragOffset: { x: 0, y: 0 } }
            : a
        ));
        
        // Check collision with cutting board when apple is dropped
        if (draggingApple) {
          handleAppleDragToCuttingboard(draggingApple);
        }
      };

      document.addEventListener('mousemove', handleAppleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleAppleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [apples, handleAppleMouseMove, handleAppleDragToCuttingboard]);

  // Apple click handler
  const handleAppleClick = useCallback((e: React.MouseEvent, appleId: number) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Simple click interaction - could add bounce effect or other animations
    console.log(`Apple ${appleId} clicked!`);
  }, []);

  // Cutting board double click handler
  const handleCuttingboardDoubleClick = useCallback(() => {
    setCuttingboardWindowMode('empty');
    setCuttingboardApple(null);
    updateWindowState('cuttingboard', { mode: 'empty', appleData: null });
    openWindow('cuttingboard');
  }, [openWindow, updateWindowState]);

  // Global mouse event listeners for watering can
  useEffect(() => {
    if (isDraggingWateringCan) {
      document.addEventListener('mousemove', handleWateringCanMouseMove);
      document.addEventListener('mouseup', handleWateringCanMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleWateringCanMouseMove);
        document.removeEventListener('mouseup', handleWateringCanMouseUp);
      };
    }
  }, [isDraggingWateringCan, handleWateringCanMouseMove, handleWateringCanMouseUp]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      // Cleanup apple animations and event listeners
      document.removeEventListener('mousemove', handleAppleMouseMove);
      document.removeEventListener('mouseup', handleAppleMouseUp);
    };
  }, [handleAppleMouseMove, handleAppleMouseUp]);

  // Separate cleanup for frog message timer
  useEffect(() => {
    return () => {
      if (frogMessageTimerRef.current) {
        clearTimeout(frogMessageTimerRef.current);
      }
    };
  }, []);

  const handleInputChange = (index: number, value: string) => {
    // Chỉ cho phép nhập 1 ký tự
    if (value.length > 1) return;
    
    // Play keyboard sound when typing
    if (value) {
      playKeyboard();
    }
    
    const newPassword = [...password];
    newPassword[index] = value;
    setPassword(newPassword);

    // Tự động chuyển sang ô tiếp theo nếu có ký tự
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }
    
    // Kiểm tra password khi đã nhập đủ 4 ký tự
    if (newPassword.every(char => char !== '') && newPassword.join('') === 'XANH') {
      handlePasswordSuccess();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    // Xử lý phím Backspace
    if (e.key === 'Backspace' && !password[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').slice(0, 4);
    const newPassword = [...password];
    
    // Play keyboard sound for each character pasted
    for (let i = 0; i < pastedData.length && i < 4; i++) {
      if (pastedData[i]) {
        playKeyboard();
      }
    }
    
    for (let i = 0; i < pastedData.length && i < 4; i++) {
      newPassword[i] = pastedData[i];
    }
    
    setPassword(newPassword);
    
    // Focus vào ô cuối cùng được paste
    const lastFilledIndex = Math.min(pastedData.length - 1, 3);
    inputRefs.current[lastFilledIndex]?.focus();
    
    // Kiểm tra password khi paste
    if (newPassword.every(char => char !== '') && newPassword.join('') === 'XANH') {
      handlePasswordSuccess();
    }
  };

  const handlePasswordSuccess = () => {
    console.log("Password success! Showing notification and frog message");
    
    // 1. Hiển thị notification popup ngoài màn hình
    setShowPasswordSuccessNotification(true);
    
    // 2. Hiển thị frog message ngay lập tức
    setFrogMessage("Xong rồi đó, thoát game đê!");
    setShowFrogMessage(true);
    
    // 3. Bắt đầu đếm 3 giây để chuyển sang "Hoặc là chưa?"
    console.log("Creating 3-second timer to change frog message");
    
    // Clear existing timer if any
    if (frogMessageTimerRef.current) {
      clearTimeout(frogMessageTimerRef.current);
    }
    
    const timer = setTimeout(() => {
      console.log("3 seconds passed, changing to 'Hoặc là chưa?'");
      setFrogMessage("Hoặc là chưa?");
    }, 3000);
    
    console.log("Timer created with ID:", timer);
    frogMessageTimerRef.current = timer;
  };


  return (
    <div style={{
      width: '100%',
      height: '100%',
      maxWidth: '300px',
      maxHeight: '200px',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
      justifyContent: 'flex-start',
      backgroundColor: '#FFF8E1',
      boxSizing: 'border-box'
    }}>
      {/* 4 ô vuông nhập mật mã */}
      <div style={{
        display: 'flex',
        gap: '12px',
        alignItems: 'center',
        marginTop: '20px'
      }}>
        {password.map((digit, index) => (
          <input
            key={index}
            ref={(el) => { inputRefs.current[index] = el; }}
            type="text"
            value={digit}
            onChange={(e) => handleInputChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={handlePaste}
            maxLength={1}
            style={{
              width: '50px',
              height: '50px',
              fontSize: '24px',
              fontWeight: '600',
              textAlign: 'center',
              border: '3px solid #e2e8f0',
              borderRadius: '12px',
              backgroundColor: '#ffffff',
              color: '#2d3748',
              outline: 'none',
              transition: 'all 0.2s ease',
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
              cursor: 'text'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#4299e1';
              e.target.style.boxShadow = '0 0 0 3px rgba(66, 153, 225, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e2e8f0';
              e.target.style.boxShadow = '0 2px 4px rgba(0, 0, 0, 0.1)';
            }}
          />
        ))}
      </div>

       {/* Ảnh sapling/tree */}
       <div 
         ref={saplingRef}
         style={{
           display: 'flex',
           alignItems: 'center',
           justifyContent: 'center',
           marginTop: '45px',
           flex: 1,
           width: '100%'
         }}
       >
          <img 
            src={showTree ? "/images/Puzzle/tree.png" : "/images/Puzzle/sapling.png"}
            alt={showTree ? "Tree" : "Sapling"}
            onClick={showTree ? handleTreeClick : undefined}
            style={{
              width: '300px',
              height: '300px',
              minWidth: '300px',
              minHeight: '300px',
              objectFit: 'contain',
              filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.1))',
              cursor: showTree ? 'pointer' : 'default',
              transform: (() => {
                const baseTransform = (() => {
                  switch (animationPhase) {
                    case 'shrinking': return 'scale(0.1)';
                    case 'swapping': return 'scale(0.1)';
                    case 'growing': return 'scale(1)';
                    case 'overshoot': return 'scale(1.03)';
                    case 'settle': return 'scale(1)';
                    default: return 'scale(1)';
                  }
                })();
                
                // Add shake effect for tree
                if (showTree && treeShakeIntensity !== 'none') {
                  const shakeAngle = treeShakeIntensity === 'light' 
                    ? PUZZLE_CONFIG.TREE_INTERACTION.LIGHT_SHAKE_ANGLE 
                    : PUZZLE_CONFIG.TREE_INTERACTION.HEAVY_SHAKE_ANGLE;
                  return `${baseTransform} rotate(${shakeAngle})`;
                }
                
                return baseTransform;
              })(),
              transition: (() => {
                if (showTree && treeShakeIntensity !== 'none') {
                  return 'transform 0.2s ease-in-out';
                }
                
                switch (animationPhase) {
                  case 'shrinking': return 'transform 0.8s ease-out';
                  case 'swapping': return 'none';
                  case 'growing': return 'transform 0.8s ease-out';
                  case 'overshoot': return 'transform 0.2s ease-out';
                  case 'settle': return 'transform 0.2s ease-in';
                  default: return 'transform 0.3s ease';
                }
              })()
            }}
          />
       </div>

      {/* Watering Can - appears when notification shows */}
      {showWateringCan && (
        <div
          ref={wateringCanRef}
           style={{
             position: 'absolute',
             left: `${wateringCanPosition.x}px`,
             top: `${wateringCanPosition.y}px`,
             width: '80px',
             height: '80px',
             cursor: isDraggingWateringCan ? 'grabbing' : 'grab',
             zIndex: 1000,
             opacity: showWateringCan ? 1 : 0,
             transform: (() => {
               if (!showWateringCan) return 'scale(0) rotate(180deg)';
               if (wateringCanTilted) return 'scale(1) rotate(-45deg)';
               return 'scale(1) rotate(0deg)';
             })(),
             transition: isDraggingWateringCan ? 'none' : 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
             filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))',
             userSelect: 'none'
           }}
          onMouseDown={handleWateringCanMouseDown}
        >
          <img 
            src="/icons/desktop/plant_8.png" 
            alt="Watering Can"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              pointerEvents: 'none'
            }}
            draggable={false}
          />
         </div>
       )}

      {/* Cuttingboard - appears when watering can shows */}
      {showCuttingboard && (
        <div
          style={{
            position: 'absolute',
            left: `${cuttingboardPosition.x}px`,
            top: `${cuttingboardPosition.y}px`,
            width: '80px',
            height: '80px',
            zIndex: 999,
            opacity: showCuttingboard ? 1 : 0,
            transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
            filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2))',
            userSelect: 'none',
            cursor: 'pointer'
          }}
          onDoubleClick={handleCuttingboardDoubleClick}
        >
          <img 
            src="/images/Puzzle/cuttingboard.png" 
            alt="Cuttingboard"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              pointerEvents: 'none'
            }}
            draggable={false}
          />
        </div>
      )}

      {/* Apples - rendered when spawned */}
      {apples.map(apple => (
        <div
          key={apple.id}
          style={{
            position: 'absolute',
            left: `${apple.position.x}px`,
            top: `${apple.position.y}px`,
            width: `${apple.scale}px`,
            height: `${apple.scale}px`,
            cursor: apple.isDragging ? 'grabbing' : 'grab',
            zIndex: 1001,
            userSelect: 'none'
          }}
          onMouseDown={(e) => handleAppleMouseDown(e, apple.id)}
          onClick={(e) => handleAppleClick(e, apple.id)}
          data-apple="true"
        >
          <img 
            src={apple.image} 
            alt="Apple"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              pointerEvents: 'none',
              filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
            }}
            draggable={false}
          />
        </div>
      ))}



      {/* CSS Animation */}
      <style jsx>{`
        @keyframes bubbleAppear {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.9);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>

     </div>
   );
 }
