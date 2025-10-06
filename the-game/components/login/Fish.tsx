"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { LOGIN_CONFIG } from '@/config/loginConfig';
import { useFishSprite } from '@/hooks/useFishSprite';
import { useFishInteraction } from '@/hooks/useFishInteraction';

interface FishProps {
  x: number;
  y: number;
  answer: string;
  onAnswerSubmit: (answer: string) => void;
  isCorrect: boolean | null;
  animationPhase: string;
  correctAnswer: string | null;
  onAnimationComplete?: (step: number) => void;
  currentStep?: number;
}

export default function Fish({ x, y, answer, onAnswerSubmit, isCorrect, animationPhase, correctAnswer, onAnimationComplete, currentStep }: FishProps) {
  const fishSprite = useFishSprite(answer);
  const fishInteraction = useFishInteraction({ answer, onAnswerSubmit, isCorrect, correctAnswer });

  const [position, setPosition] = useState({ x, y });
  const [isFlashing, setIsFlashing] = useState(false);
  const [isSwimming, setIsSwimming] = useState(false);
  const [swimDirection, setSwimDirection] = useState({ x: 1, y: 0 });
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
  const [mounted, setMounted] = useState(false);
  const animationFrameRef = useRef<number | null>(null);
  const swimAnimationRef = useRef<number | null>(null);
  const moveAnimationRef = useRef<number | null>(null);

  useEffect(() => {
    setMounted(true);
    setSwimDirection({ 
      x: Math.random() > 0.5 ? 1 : -1, 
      y: (Math.random() - 0.5) * 2 
    });
  }, [answer, x, y]);

  useEffect(() => {
    if (isMovingToTarget) {
      let animationId: number;
      let isActive = true;
      
      const moveToTarget = () => {
        if (!isActive) return;
        
        setPosition(prev => {
          const dx = targetPosition.x - prev.x;
          const dy = targetPosition.y - prev.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          
          if (distance < 0.5) {
            setIsMovingToTarget(false);
            if (animationPhase === LOGIN_CONFIG.PHASES.FISH_GATHER && currentStep === LOGIN_CONFIG.STEPS.FISH_GATHER) {
              if (onAnimationComplete) {
                setTimeout(() => onAnimationComplete(LOGIN_CONFIG.STEPS.FISH_GATHER), 0);
              }
            } else if (animationPhase === LOGIN_CONFIG.PHASES.FISH_EXIT && currentStep === LOGIN_CONFIG.STEPS.FISH_EXIT) {
              setTimeout(() => {
                if (onAnimationComplete) {
                  onAnimationComplete(LOGIN_CONFIG.STEPS.FISH_EXIT);
                }
              }, LOGIN_CONFIG.ANIMATION.FISH_EXIT_DURATION);
            }
            return targetPosition;
          }
          
          const moveSpeed = 0.3;
          const newX = prev.x + (dx / distance) * moveSpeed;
          const newY = prev.y + (dy / distance) * moveSpeed;
          
          if (dx > 0) {
            setIsFlipped(false);
          } else if (dx < 0) {
            setIsFlipped(true);
          }
          
          return { x: newX, y: newY };
        });
        
        if (isActive) {
          animationId = requestAnimationFrame(moveToTarget);
        }
      };
      
      animationId = requestAnimationFrame(moveToTarget);
      
      return () => {
        isActive = false;
        if (animationId) {
          cancelAnimationFrame(animationId);
        }
      };
    }
  }, [isMovingToTarget, targetPosition]);

  useEffect(() => {
    if (!isFlashing && animationPhase === LOGIN_CONFIG.PHASES.IDLE && !isMovingToTarget) {
      let animationId: number;
      let isActive = true;
      
      const swim = () => {
        if (!isActive) return;
        
        setPosition(prev => {
          let newX = prev.x + swimDirection.x * swimSpeed;
          let newY = prev.y + swimDirection.y * swimSpeed;
          let newDirection = { ...swimDirection };
          
          if (newX <= 5) {
            newDirection.x = Math.abs(newDirection.x);
            newX = 5;
          } else if (newX >= 95) {
            newDirection.x = -Math.abs(newDirection.x);
            newX = 95;
          }
          
          if (newY <= 10) {
            newDirection.y = Math.abs(newDirection.y);
            newY = 10;
          } else if (newY >= 80) {
            newDirection.y = -Math.abs(newDirection.y);
            newY = 80;
          }
          
          if (newDirection.x !== swimDirection.x || newDirection.y !== swimDirection.y) {
            setSwimDirection(newDirection);
            setIsFlipped(newDirection.x < 0);
          }
          
          return { x: newX, y: newY };
        });
        
        if (isActive) {
          animationId = requestAnimationFrame(swim);
        }
      };
      
      animationId = requestAnimationFrame(swim);
      
      return () => {
        isActive = false;
        if (animationId) {
          cancelAnimationFrame(animationId);
        }
      };
    }
  }, [isFlashing, animationPhase, swimDirection, swimSpeed]);

  useEffect(() => {
    if (isCorrect === false) {
      setIsFlashing(true);
      setIsSwimming(false);
      setIsMovingToTarget(false);
      setIsDiving(false);
      setIsRotated(false);
      setShowString(false);
      setStringConnected(false);
      setFixedStringLength(null);
      setFixedStringAngle(null);
      
      setTimeout(() => {
        setIsFlashing(false);
        setSwimSpeed(LOGIN_CONFIG.FISH.SWIM_SPEED_FAST);
        setSwimDirection({ x: Math.random() > 0.5 ? 1 : -1, y: Math.random() > 0.5 ? 1 : -1 });
        setPosition({
          x: Math.random() * 60 + 20,
          y: Math.random() * 50 + 25
        });
        setTimeout(() => {
          setSwimSpeed(LOGIN_CONFIG.FISH.SWIM_SPEED_NORMAL);
          setSwimDirection({ 
            x: Math.random() > 0.5 ? 1 : -1, 
            y: (Math.random() - 0.5) * 2 
          });
        }, LOGIN_CONFIG.FISH.SPEED_RESET_DELAY);
      }, LOGIN_CONFIG.FISH.FLASH_DURATION);
    } else if (isCorrect === null) {
      setIsFlashing(false);
      setIsSwimming(false);
      setIsMovingToTarget(false);
      setIsDiving(false);
      setIsRotated(false);
      setShowString(false);
      setStringConnected(false);
      setFixedStringLength(null);
      setFixedStringAngle(null);
      setSwimSpeed(LOGIN_CONFIG.FISH.SWIM_SPEED_NORMAL);
      setSwimDirection({ 
        x: Math.random() > 0.5 ? 1 : -1, 
        y: (Math.random() - 0.5) * 2 
      });
    }
  }, [isCorrect]);

  useEffect(() => {
    
    if (answer === correctAnswer) {
      if (animationPhase === LOGIN_CONFIG.PHASES.TEXT_FADE) {
        setIsDisappeared(true);
      }
    } else {
      if (animationPhase === LOGIN_CONFIG.PHASES.FISH_GATHER) {
        setSwimSpeed(0.3);
        
        const newX = Math.random() * LOGIN_CONFIG.FISH.GATHER_AREA.WIDTH + LOGIN_CONFIG.FISH.GATHER_AREA.CENTER_OFFSET;
        const newY = LOGIN_CONFIG.FISH.GATHER_AREA.FORM_BOTTOM + LOGIN_CONFIG.FISH.GATHER_AREA.GAP + (Math.random() * LOGIN_CONFIG.FISH.GATHER_AREA.HEIGHT);
        
        setTargetPosition({ x: newX, y: newY });
        setIsMovingToTarget(true);
      }
      
      if (animationPhase === LOGIN_CONFIG.PHASES.FISH_DIVE) {
        setIsDiving(true);
        setTimeout(() => {
          if (onAnimationComplete && currentStep === LOGIN_CONFIG.STEPS.FISH_DIVE) {
            setTimeout(() => onAnimationComplete(LOGIN_CONFIG.STEPS.FISH_DIVE), 0);
          }
        }, LOGIN_CONFIG.ANIMATION.FISH_DIVE_DURATION);
      }
      
      if (animationPhase === LOGIN_CONFIG.PHASES.STRINGS_APPEAR) {
        setTimeout(() => {
          setShowString(true);
        }, 200);
        
        setTimeout(() => {
          if (onAnimationComplete && currentStep === LOGIN_CONFIG.STEPS.STRINGS_APPEAR) {
            setTimeout(() => onAnimationComplete(LOGIN_CONFIG.STEPS.STRINGS_APPEAR), 0);
          }
        }, LOGIN_CONFIG.ANIMATION.STRINGS_APPEAR_DURATION);
      }
      
      if (animationPhase === LOGIN_CONFIG.PHASES.STRINGS_CONNECT) {
        setTimeout(() => {
          setStringConnected(true);
          
          setTimeout(() => {
            const screenCenterX = 50;
            const screenCenterY = 50;
            const fishX = position.x;
            const fishY = position.y;
            const dx = screenCenterX - fishX;
            const dy = screenCenterY - fishY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            const angle = Math.atan2(dy, dx) * (180 / Math.PI);
            
            const pixelDistance = (distance / 100) * window.innerWidth * LOGIN_CONFIG.FISH.STRING_LENGTH_MULTIPLIER;
            
            requestAnimationFrame(() => {
              setFixedStringLength(pixelDistance);
              setFixedStringAngle(angle);
            });
            
            if (onAnimationComplete && currentStep === LOGIN_CONFIG.STEPS.STRINGS_CONNECT) {
              setTimeout(() => onAnimationComplete(LOGIN_CONFIG.STEPS.STRINGS_CONNECT), 0);
            }
          }, LOGIN_CONFIG.ANIMATION.STRINGS_CONNECT_DURATION);
        }, 300);
      }
      
      if (animationPhase === LOGIN_CONFIG.PHASES.FISH_EXIT) {
        const exitX = position.x;
        const exitY = 150;
        
        setTargetPosition({ x: exitX, y: exitY });
        setIsMovingToTarget(true);
      }
    }
  }, [animationPhase, answer, correctAnswer]);

  const handleDragStart = useCallback((e: React.DragEvent) => {
    e.dataTransfer.setData('text/plain', answer);
    e.dataTransfer.effectAllowed = 'move';
  }, [answer]);

  // Memoize fish styles
  const fishStyles = useMemo(() => ({
    left: `${position.x}%`,
    top: `${position.y}%`,
    width: `${LOGIN_CONFIG.FISH.SIZE}px`,
    height: `${LOGIN_CONFIG.FISH.SIZE}px`,
    cursor: 'grab',
    overflow: 'visible',
    transition: 'transform 0.3s ease'
  }), [position.x, position.y]);

  const fishClasses = useMemo(() => 
    `fish ${isFlashing ? 'flashing' : ''} ${isSwimming ? 'swimming' : ''} ${isRotated ? 'rotated' : ''}`,
    [isFlashing, isSwimming, isRotated]
  );

  const imageStyles = useMemo(() => ({
    width: '100%',
    height: '100%',
    objectFit: 'contain' as const,
    filter: isFlashing ? 'hue-rotate(0deg) saturate(2) brightness(1.5)' : 'none',
    transform: `${isFlipped ? 'scaleX(-1)' : 'scaleX(1)'} ${isRotated ? 'rotate(90deg)' : 'rotate(0deg)'} ${isDiving ? 'rotate(90deg)' : ''}`,
    transition: 'transform 0.5s ease',
    opacity: isDisappeared ? 0 : 1
  }), [isFlashing, isFlipped, isRotated, isDiving, isDisappeared]);

  if (!mounted) return null;

  if (isDisappeared && answer === correctAnswer) return null;

  return (
    <div
      className={fishClasses}
      style={fishStyles}
      onDragStart={handleDragStart}
      draggable
      data-fish="true"
    >
      <img 
        src={fishSprite} 
        alt={answer}
        style={imageStyles}
      />
      <div style={{ 
        position: 'absolute',
        bottom: '-40px',
        left: '50%',
        transform: 'translateX(-50%)',
        background: 'none',
        color: '#333',
        padding: '4px 8px',
        borderRadius: '4px',
        fontSize: '14px',
        fontWeight: 'bold',
        whiteSpace: 'nowrap',
        zIndex: 9999,
        border: 'none',
        textShadow: '1px 1px 2px rgba(255, 255, 255, 0.8)',
        opacity: isDisappeared ? 0 : 1,
        transition: 'opacity 0.3s ease'
      }}>{answer}</div>
      
      {showString && answer !== correctAnswer && !isDisappeared && (() => {
        const screenCenterX = 50;
        const screenCenterY = 50;
        const fishX = position.x;
        const fishY = position.y;
        
        const dx = screenCenterX - fishX;
        const dy = screenCenterY - fishY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        
        const pixelDistance = (distance / 100) * window.innerWidth * LOGIN_CONFIG.FISH.STRING_LENGTH_MULTIPLIER;
        const stringLength = stringConnected ? 
          (fixedStringLength ? `${fixedStringLength}px` : `${pixelDistance}px`) : 
          '0px';
        const stringAngle = stringConnected ? 
          (fixedStringAngle !== null ? fixedStringAngle : angle) : 
          angle;
        
        return (
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '60%',
              width: stringLength,
              height: '2px',
              background: 'linear-gradient(90deg, #4A90E2, #7B68EE)',
              transform: `translateY(-50%) rotate(${stringAngle}deg)`,
              transformOrigin: 'left center',
              transition: 'width 1s ease-in-out, opacity 0.3s ease',
              zIndex: 5,
              boxShadow: '0 0 4px rgba(74, 144, 226, 0.5)',
              opacity: isDisappeared ? 0 : (stringConnected ? 1 : 0.7)
            }}
          />
        );
      })()}
    </div>
  );
}