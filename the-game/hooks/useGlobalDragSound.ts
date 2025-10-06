/**
 * Global Drag Sound Hook
 * Automatically plays drag sounds for any draggable element
 */

import { useEffect, useRef } from 'react';
import { useDragSound } from './useSound';

export function useGlobalDragSound() {
  const { playDragStart, playDragEnd } = useDragSound();
  const isDraggingRef = useRef(false);
  const dragStartTimeRef = useRef<number>(0);

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      // Check if the target is draggable or has draggable parent
      const target = e.target as HTMLElement;
      const draggableElement = target.closest(`
        [draggable="true"], 
        [data-draggable="true"], 
        .draggable, 
        [style*="cursor: grab"], 
        [style*="cursor: grabbing"],
        [data-misc-container] .item-card,
        .frog-container,
        .window-frame,
        [data-window-draggable="true"],
        .card-rotate,
        .desktop-icon,
        .icon,
        [data-fish="true"],
        [data-apple="true"],
        [data-falling-tool="true"],
        [data-desktop-icon="true"]
      `);
      
      if (draggableElement && !isDraggingRef.current) {
        isDraggingRef.current = true;
        dragStartTimeRef.current = Date.now();
        
        // Play drag start sound
        playDragStart();
        console.log('Global drag sound: Drag start detected on', draggableElement);
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (isDraggingRef.current) {
        const dragDuration = Date.now() - dragStartTimeRef.current;
        
        // Only play drag end sound if drag lasted more than 100ms
        if (dragDuration > 100) {
          playDragEnd();
          console.log('Global drag sound: Drag end detected');
        }
        
        isDraggingRef.current = false;
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      // Reset drag state if mouse moves without being pressed
      if (!e.buttons && isDraggingRef.current) {
        isDraggingRef.current = false;
      }
    };

    // Add global event listeners
    document.addEventListener('mousedown', handleMouseDown, true);
    document.addEventListener('mouseup', handleMouseUp, true);
    document.addEventListener('mousemove', handleMouseMove, true);

    return () => {
      document.removeEventListener('mousedown', handleMouseDown, true);
      document.removeEventListener('mouseup', handleMouseUp, true);
      document.removeEventListener('mousemove', handleMouseMove, true);
    };
  }, [playDragStart, playDragEnd]);

  return {
    isDragging: isDraggingRef.current
  };
}
