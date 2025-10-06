"use client";

import React, { useRef, useState, useCallback, useMemo } from "react";
import { useGame } from "@/hooks/useGame";
import { useGridLayout } from "@/hooks/useGridLayout";
import { DESKTOP_CONFIG } from "@/config/desktopConfig";
import { useMemoizedStyle, usePerformanceMonitor } from "@/utils/performance";
import { useGameContext } from "@/context/GameProvider";

type Props = { label: string; onOpen: () => void; iconKey?: string };

export default function Icon({ label, onOpen, iconKey }: Props) {
  usePerformanceMonitor(`Icon-${label}`);
  
  const { iconPositions, updateIconPosition, snapIconToGrid } = useGame();
  const { customIconPaths } = useGameContext();
  const { gridConfig } = useGridLayout();
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const animationFrameRef = useRef<number | null>(null);
  const key = iconKey || label;
  const position = iconPositions[key] || { x: 16, y: 16 };

  const getIconPath = useCallback((iconLabel: string): string => {
    // Check for custom path first
    const customPath = customIconPaths[`desktop-${iconLabel.toLowerCase()}`];
    if (customPath) {
      return customPath;
    }
    
    // Fallback to default config
    const config = Object.values(DESKTOP_CONFIG.ICON_CONFIGS).find(
      c => c.key === iconLabel || c.label === iconLabel
    );
    return config?.path || `/icons/${iconLabel.toLowerCase()}.svg`;
  }, [customIconPaths]);

  // Simple click to open - no double click needed
  const handleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isDragging) {
      setIsClicked(true);
      // Reset click animation after a short delay
      setTimeout(() => setIsClicked(false), 200);
      onOpen();
    }
  }, [onOpen, isDragging]);

  // Immediate drag on mouse down - no long press needed
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const offset = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
    setDragOffset(offset);
    setDragPosition({ x: e.clientX - offset.x, y: e.clientY - offset.y });
    setIsDragging(true);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    
    animationFrameRef.current = requestAnimationFrame(() => {
      const newX = e.clientX - dragOffset.x;
      const newY = e.clientY - dragOffset.y;
      
      setDragPosition({ x: newX, y: newY });
      updateIconPosition(key, { x: newX, y: newY });
    });
  }, [isDragging, dragOffset, key, updateIconPosition]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    
    // Snap to grid when drag ends
    snapIconToGrid(key, dragPosition);
  }, [key, dragPosition, snapIconToGrid]);

  // Add global mouse event listeners when dragging
  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Memoized styles for better performance
  const getIconStyles = useMemoizedStyle(() => ({
    position: 'absolute' as const,
    left: isDragging ? dragPosition.x : position.x,
    top: isDragging ? dragPosition.y : position.y,
    width: gridConfig.cellWidth,
    height: gridConfig.cellHeight,
    cursor: isDragging ? 'grabbing' : 'pointer',
    transition: isDragging ? 'none' : 'transform 0.2s ease-out, background-color 0.2s ease-out',
    zIndex: isDragging ? 1000 : 'auto',
    transform: isClicked 
      ? 'scale(0.95)' 
      : (isHovered && !isDragging ? 'scale(1.05)' : 'scale(1)'),
    opacity: isDragging ? 0.8 : 1,
  }), [isDragging, dragPosition, position, gridConfig.cellWidth, gridConfig.cellHeight, isHovered, isClicked]);

  const getIconContentStyles = useMemoizedStyle(() => ({
    width: '100%',
    height: '100%',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: DESKTOP_CONFIG.ICON.PADDING,
    borderRadius: DESKTOP_CONFIG.ICON.BORDER_RADIUS,
    backgroundColor: isHovered && !isDragging ? 'rgba(255, 255, 255, 0.2)' : 'transparent',
    border: '2px solid transparent',
    boxSizing: 'border-box' as const,
    userSelect: 'none' as const,
  }), [isHovered, isDragging]);

  const getImageStyles = useMemoizedStyle(() => ({
    width: DESKTOP_CONFIG.ICON.IMAGE_SIZE,
    height: DESKTOP_CONFIG.ICON.IMAGE_SIZE,
    objectFit: 'contain' as const,
    marginBottom: 4,
  }), []);

  const getLabelStyles = useMemoizedStyle(() => ({
    fontSize: DESKTOP_CONFIG.ICON.FONT_SIZE,
    lineHeight: DESKTOP_CONFIG.ICON.LINE_HEIGHT,
    textAlign: 'center' as const,
    color: '#333',
    fontWeight: '500',
    wordBreak: 'break-word' as const,
    maxWidth: '100%',
  }), []);

  return (
    <div
      style={getIconStyles}
      onClick={handleClick}
      onMouseDown={handleMouseDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-desktop-icon="true"
    >
      <div style={getIconContentStyles}>
        <img
          src={getIconPath(key)}
          alt={label}
          style={getImageStyles}
          draggable={false}
        />
        <div style={getLabelStyles}>
          {label}
        </div>
      </div>
    </div>
  );
}