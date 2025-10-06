"use client";

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { MISCELLANEOUS_CONFIG } from '@/config';
import { useGame } from '@/hooks/useGame';
import { useGameContext } from '@/context/GameProvider';
import { useGameSounds } from '@/hooks/useSound';
import FallingTools from './FallingTools';

interface MiscellaneousWindowProps {
  win: { id: string; title: string; app: string };
  onBeforeClose?: React.MutableRefObject<(() => void) | undefined>;
}

export default function MiscellaneousWindow({ win, onBeforeClose }: MiscellaneousWindowProps) {
  const { openWindow } = useGame();
  const { customIconPaths, toggleWindow } = useGameContext();
  const { playAppleFall } = useGameSounds();
  
  // State for penholder drag and shake
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [isShaking, setIsShaking] = useState(false);
  const [showFallingTools, setShowFallingTools] = useState(false);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  
  const containerRef = useRef<HTMLDivElement>(null);
  const penholderRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastPositionRef = useRef({ x: 0, y: 0 });
  const shakeThreshold = 20; // Minimum movement to detect shake
  const shakeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update container size
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setContainerSize({ width: rect.width, height: rect.height });
      }
    };
    
    updateSize();
    
    // Update size on window resize
    window.addEventListener('resize', updateSize);
    
    // Update size continuously to catch window dragging
    const intervalId = setInterval(updateSize, 100);
    
    return () => {
      window.removeEventListener('resize', updateSize);
      clearInterval(intervalId);
    };
  }, []);

  // Shake detection - only when dragging
  const detectShake = useCallback((currentX: number, currentY: number) => {
    if (!isDragging) return;
    
    const deltaX = Math.abs(currentX - lastPositionRef.current.x);
    const deltaY = Math.abs(currentY - lastPositionRef.current.y);
    const totalMovement = deltaX + deltaY;
    
    if (totalMovement > shakeThreshold) {
      setIsShaking(true);
      setShowFallingTools(true);
      
      // Play falling sound when tools start falling
      playAppleFall();
      
      // Clear existing timeout
      if (shakeTimeoutRef.current) {
        clearTimeout(shakeTimeoutRef.current);
      }
      
      // Reset shake state after animation
      shakeTimeoutRef.current = setTimeout(() => {
        setIsShaking(false);
      }, 2000);
    }
    
    lastPositionRef.current = { x: currentX, y: currentY };
  }, [isDragging, playAppleFall]);

  // Penholder drag handlers
  const handlePenholderMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const rect = penholderRef.current?.getBoundingClientRect();
    const containerRect = containerRef.current?.getBoundingClientRect();
    if (!rect || !containerRect) return;
    
    const offset = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
    
    // Calculate position relative to container
    const initialX = rect.left - containerRect.left;
    const initialY = rect.top - containerRect.top;
    
    setDragOffset(offset);
    setDragPosition({ x: initialX, y: initialY });
    setIsDragging(true);
    lastPositionRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    animationFrameRef.current = requestAnimationFrame(() => {
      const containerRect = containerRef.current!.getBoundingClientRect();
      
      // Calculate position relative to container
      const newX = e.clientX - containerRect.left - dragOffset.x;
      const newY = e.clientY - containerRect.top - dragOffset.y;
      
      // Constrain to container bounds
      const constrainedX = Math.max(0, Math.min(newX, containerRect.width - 200));
      const constrainedY = Math.max(0, Math.min(newY, containerRect.height - 150));
      
      setDragPosition({ x: constrainedX, y: constrainedY });
      
      // Detect shake during drag
      detectShake(e.clientX, e.clientY);
    });
  }, [isDragging, dragOffset, detectShake, playAppleFall]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    
    // Reset position to original grid position after a short delay
    setTimeout(() => {
      setDragPosition({ x: 0, y: 0 });
    }, 100);
  }, []);

  // Global mouse event listeners
  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (shakeTimeoutRef.current) {
        clearTimeout(shakeTimeoutRef.current);
      }
    };
  }, []);

  const handleItemClick = (itemId: string) => {
    if (itemId === 'stickers') {
      toggleWindow('stickers');
    }
  };

  const handleFallingToolsComplete = useCallback(() => {
    setShowFallingTools(false);
  }, []);

  // Get custom icon path or fallback to config
  const getIconPath = (itemId: string) => {
    const customPath = customIconPaths[`misc-${itemId.toLowerCase()}`];
    if (customPath) {
      return customPath;
    }
    
    // Fallback to config
    switch (itemId) {
      case 'stickers':
        return MISCELLANEOUS_CONFIG.IMAGES.STICKERS.ICON;
      case 'penholder':
        return MISCELLANEOUS_CONFIG.IMAGES.PENHOLDER.ICON;
      default:
        return '';
    }
  };
  return (
    <div 
      ref={containerRef}
      data-misc-container
      style={{
        padding: MISCELLANEOUS_CONFIG.CONTAINER.PADDING,
        textAlign: MISCELLANEOUS_CONFIG.CONTAINER.TEXT_ALIGN,
        color: MISCELLANEOUS_CONFIG.CONTAINER.COLOR,
        minHeight: MISCELLANEOUS_CONFIG.CONTAINER.MIN_HEIGHT,
        display: MISCELLANEOUS_CONFIG.CONTAINER.DISPLAY,
        flexDirection: MISCELLANEOUS_CONFIG.CONTAINER.FLEX_DIRECTION,
        alignItems: MISCELLANEOUS_CONFIG.CONTAINER.ALIGN_ITEMS,
        justifyContent: MISCELLANEOUS_CONFIG.CONTAINER.JUSTIFY_CONTENT,
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      <div style={{
        display: MISCELLANEOUS_CONFIG.GRID.DISPLAY,
        gridTemplateColumns: MISCELLANEOUS_CONFIG.GRID.GRID_TEMPLATE_COLUMNS,
        gap: MISCELLANEOUS_CONFIG.GRID.GAP,
        width: MISCELLANEOUS_CONFIG.GRID.WIDTH,
        maxWidth: MISCELLANEOUS_CONFIG.GRID.MAX_WIDTH,
        flex: MISCELLANEOUS_CONFIG.GRID.FLEX
      }}>
        {MISCELLANEOUS_CONFIG.ITEMS.map((item, index) => {
          const isPenholder = item.id === 'penholder';
          const isDraggingThis = isPenholder && isDragging;
          
          return (
            <div
              key={item.id}
              ref={isPenholder ? penholderRef : undefined}
              data-draggable="true"
              style={{
                padding: MISCELLANEOUS_CONFIG.ITEM_CARD.PADDING,
                backgroundColor: MISCELLANEOUS_CONFIG.ITEM_CARD.BACKGROUND_COLOR,
                borderRadius: MISCELLANEOUS_CONFIG.ITEM_CARD.BORDER_RADIUS,
                cursor: isPenholder ? (isDragging ? 'grabbing' : 'grab') : MISCELLANEOUS_CONFIG.ITEM_CARD.CURSOR,
                transition: isDraggingThis ? 'none' : MISCELLANEOUS_CONFIG.ITEM_CARD.TRANSITION,
                border: MISCELLANEOUS_CONFIG.ITEM_CARD.BORDER,
                display: MISCELLANEOUS_CONFIG.ITEM_CARD.DISPLAY,
                flexDirection: MISCELLANEOUS_CONFIG.ITEM_CARD.FLEX_DIRECTION,
                alignItems: MISCELLANEOUS_CONFIG.ITEM_CARD.ALIGN_ITEMS,
                justifyContent: MISCELLANEOUS_CONFIG.ITEM_CARD.JUSTIFY_CONTENT,
                height: MISCELLANEOUS_CONFIG.ITEM_CARD.HEIGHT,
                minHeight: MISCELLANEOUS_CONFIG.ITEM_CARD.MIN_HEIGHT,
                position: isDraggingThis ? 'absolute' : 'relative',
                left: isDraggingThis ? `${dragPosition.x}px` : 'auto',
                top: isDraggingThis ? `${dragPosition.y}px` : 'auto',
                zIndex: isDraggingThis ? 1000 : 'auto',
                opacity: isDraggingThis ? 0.8 : 1,
                transform: isShaking && isPenholder ? 'rotate(5deg)' : 'rotate(0deg)',
                userSelect: 'none'
              }}
              onClick={() => !isPenholder && handleItemClick(item.id)}
              onMouseEnter={(e) => {
                if (MISCELLANEOUS_CONFIG.FEATURES.ENABLE_HOVER_EFFECTS && !isDraggingThis) {
                  e.currentTarget.style.backgroundColor = MISCELLANEOUS_CONFIG.HOVER.BACKGROUND_COLOR;
                  e.currentTarget.style.transform = MISCELLANEOUS_CONFIG.HOVER.TRANSFORM;
                  e.currentTarget.style.boxShadow = MISCELLANEOUS_CONFIG.HOVER.BOX_SHADOW;
                }
              }}
              onMouseLeave={(e) => {
                if (MISCELLANEOUS_CONFIG.FEATURES.ENABLE_HOVER_EFFECTS && !isDraggingThis) {
                  e.currentTarget.style.backgroundColor = MISCELLANEOUS_CONFIG.ITEM_CARD.BACKGROUND_COLOR;
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }
              }}
            >
            <div 
              style={{
                fontSize: MISCELLANEOUS_CONFIG.ICON.FONT_SIZE,
                marginBottom: MISCELLANEOUS_CONFIG.ICON.MARGIN_BOTTOM,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onMouseDown={isPenholder ? handlePenholderMouseDown : undefined}
            >
              <img 
                src={getIconPath(item.id)} 
                alt={item.label}
                style={{ width: '64px', height: '64px' }}
                onError={(e) => {
                  // Fallback to emoji if image fails to load
                  e.currentTarget.style.display = 'none';
                  const parent = e.currentTarget.parentElement;
                  if (parent) {
                    parent.innerHTML = `<span style="font-size: 48px;">${(item as any).icon || '📁'}</span>`;
                  }
                }}
              />
            </div>
            <div style={{
              fontSize: MISCELLANEOUS_CONFIG.LABEL.FONT_SIZE,
              opacity: MISCELLANEOUS_CONFIG.LABEL.OPACITY,
              fontWeight: MISCELLANEOUS_CONFIG.LABEL.FONT_WEIGHT,
              color: MISCELLANEOUS_CONFIG.LABEL.COLOR
            }}>{item.label}</div>
            </div>
          );
        })}
      </div>
      <div style={{
        marginTop: MISCELLANEOUS_CONFIG.COMING_SOON.MARGIN_TOP,
        fontSize: MISCELLANEOUS_CONFIG.COMING_SOON.FONT_SIZE,
        opacity: MISCELLANEOUS_CONFIG.COMING_SOON.OPACITY,
        fontStyle: MISCELLANEOUS_CONFIG.COMING_SOON.FONT_STYLE
      }}>
        {MISCELLANEOUS_CONFIG.COMING_SOON.TEXT}
      </div>
      
      {/* Falling Tools Animation */}
      <FallingTools
        isActive={showFallingTools}
        containerWidth={containerSize.width}
        containerHeight={containerSize.height}
        onAnimationComplete={handleFallingToolsComplete}
      />
    </div>
  );
}
