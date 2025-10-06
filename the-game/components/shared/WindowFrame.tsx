"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import { useGame } from "@/hooks/useGame";
import { DESKTOP_CONFIG } from "@/config/desktopConfig";
import { WINDOW_CONFIG } from "@/config/windowConfig";

interface WindowFrameProps {
  win: { id: string; title: string; app: string };
  children: React.ReactNode;
  titleBarColor?: string;
  onBeforeClose?: () => void;
  customStyles?: {
    width?: number;
    height?: number;
    colors?: {
      background?: string;
      backgroundAlt?: string;
      titleBar?: string;
      titleBorder?: string;
      border?: string;
    };
    titleBar?: {
      heightRatio?: number;
      padding?: string;
      fontSize?: string;
      fontWeight?: string;
      color?: string;
    };
    controlButtons?: {
      size?: number;
      spacing?: number;
      colors?: {
        close?: string;
        minimize?: string;
        maximize?: string;
      };
      position?: {
        left?: number;
        top?: number;
      };
    };
  };
}

export default function WindowFrame({ win, children, titleBarColor, onBeforeClose, customStyles }: WindowFrameProps) {
  const { closeWindow, getWindowPosition, updateWindowPosition, bringWindowToFront, getWindowZIndex, windowsToClose } = useGame();
  const ref = useRef<HTMLDivElement>(null);
  const currentPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [pos, setPos] = useState<{ x: number; y: number }>(() => {
    const initialPos = getWindowPosition(win.id);
    currentPosRef.current = initialPos;
    return initialPos;
  });
  
  const [isVisible, setIsVisible] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  
  // Check if this window should start closing animation
  const shouldStartClosing = windowsToClose.has(win.id);
  const [isDragging, setIsDragging] = useState(false);

  // Trigger closing animation when shouldStartClosing becomes true
  useEffect(() => {
    if (shouldStartClosing && !isClosing) {
      setIsClosing(true);
    }
  }, [shouldStartClosing, isClosing]);

  useEffect(() => {
    const newPosition = getWindowPosition(win.id);
    setPos(newPosition);
    currentPosRef.current = newPosition;
  }, [getWindowPosition, win.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 50);
    
    return () => clearTimeout(timer);
  }, []);
  const [size, setSize] = useState<{ width: number; height: number }>({
    width: customStyles?.width || DESKTOP_CONFIG.WINDOW_STYLE.WIDTH,
    height: customStyles?.height || DESKTOP_CONFIG.WINDOW_STYLE.HEIGHT,
  });
  const [isResizing, setIsResizing] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [originalSize, setOriginalSize] = useState<{ width: number; height: number }>({
    width: customStyles?.width || DESKTOP_CONFIG.WINDOW_STYLE.WIDTH,
    height: customStyles?.height || DESKTOP_CONFIG.WINDOW_STYLE.HEIGHT,
  });
  const [originalPos, setOriginalPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const handleTitleMouseDown = (e: React.MouseEvent) => {
    bringWindowToFront(win.id);
    
    if (isMaximized || isAnimating) return;
    
    // Check if we're at the top edge of the desktop grid
    const desktopGridTop = 0; // Desktop grid starts at y=0
    const currentY = currentPosRef.current.y;
    const titleBarHeight = 30; // Approximate title bar height
    
    // If window is at or very close to the top edge, prevent dragging
    if (currentY <= desktopGridTop + 5) {
      console.log('Cannot drag window from top edge of desktop grid');
      return;
    }
    
    const startX = e.clientX;
    const startY = e.clientY;
    const init = { ...currentPosRef.current };
    
    const onMove = (ev: MouseEvent) => {
      setIsDragging(true);
      const newPos = { 
        x: init.x + ev.clientX - startX, 
        y: init.y + ev.clientY - startY 
      };
      
      // Prevent dragging to the very top edge
      const minY = desktopGridTop + 5;
      if (newPos.y < minY) {
        newPos.y = minY;
      }
      
      setPos(newPos);
      currentPosRef.current = newPos;
    };
    
    const onUp = () => {
      setIsDragging(false);
      updateWindowPosition(win.id, currentPosRef.current);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const handleResizeMouseDown = (e: React.MouseEvent, direction: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isMaximized || isAnimating) return;
    
    setIsResizing(true);
    
    const startX = e.clientX;
    const startY = e.clientY;
    const initSize = { ...size };
    const initPos = { ...pos };
    
    const windowSize = WINDOW_CONFIG.getWindowSize(win.app);
    const minWidth = (windowSize as any).minWidth || DESKTOP_CONFIG.WINDOW_STYLE.RESPONSIVE.MIN_WIDTH;
    const minHeight = (windowSize as any).minHeight || DESKTOP_CONFIG.WINDOW_STYLE.RESPONSIVE.MIN_HEIGHT;
    
    let animationId: number | null = null;
    
    const onMove = (ev: MouseEvent) => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      
      animationId = requestAnimationFrame(() => {
        const deltaX = ev.clientX - startX;
        const deltaY = ev.clientY - startY;
        
        let newWidth = initSize.width;
        let newHeight = initSize.height;
        let newX = initPos.x;
        let newY = initPos.y;
        
        if (direction.includes('right')) {
          newWidth = Math.max(
            minWidth,
            initSize.width + deltaX
          );
        }
        if (direction.includes('left')) {
          newWidth = Math.max(
            minWidth,
            initSize.width - deltaX
          );
          newX = initPos.x + (initSize.width - newWidth);
        }
        if (direction.includes('bottom')) {
          newHeight = Math.max(
            minHeight,
            initSize.height + deltaY
          );
        }
        if (direction.includes('top')) {
          newHeight = Math.max(
            minHeight,
            initSize.height - deltaY
          );
          newY = initPos.y + (initSize.height - newHeight);
        }
        
        setSize({ width: newWidth, height: newHeight });
        setPos({ x: newX, y: newY });
      });
    };
    
    const onUp = () => {
      setIsResizing(false);
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const windowStyles = useMemo(() => {
    const config = DESKTOP_CONFIG.WINDOW_STYLE;
    
    return {
      position: 'absolute' as const,
      left: pos.x,
      top: pos.y,
      width: size.width,
      height: size.height,
      zIndex: getWindowZIndex(win.id), // Dynamic z-index
      cursor: 'default',
      resize: 'none' as const,
      overflow: 'hidden' as const,
      opacity: isClosing ? 0 : (isVisible ? 1 : 0),
      transform: isClosing 
        ? 'scale(0.8) translateY(20px)' 
        : (isVisible ? 'scale(1) translateY(0)' : 'scale(0.8) translateY(-20px)'),
      transition: (isDragging || isResizing)
        ? 'none'
        : 'opacity 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), width 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), height 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), left 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), top 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      willChange: (isDragging || isResizing) ? 'transform, width, height, left, top' : 'auto',
    };
  }, [pos.x, pos.y, size.width, size.height, getWindowZIndex(win.id), isClosing, isVisible, isDragging, isResizing, isMaximized, isAnimating]);

  const getTitleBarStyles = useMemo(() => {
    const config = DESKTOP_CONFIG.WINDOW_STYLE;
    const colors = customStyles?.colors || config.WINDOW_COLORS;
    const titleBar = customStyles?.titleBar || config.TITLE_BAR;
    
    const titleBarBg = titleBarColor || (colors as any).TITLE_BAR;
    
    const fontSize = parseInt((titleBar as any).FONT_SIZE);
    const titleBarHeight = Math.max(
      (titleBar as any).MIN_HEIGHT,
      fontSize + ((titleBar as any).PADDING_VERTICAL * 2)
    );
    
    return {
      position: 'absolute' as const,
      top: 3,
      left: 3,
      right: 3,
      height: titleBarHeight,
      background: titleBarBg,
      borderBottom: `3px solid ${(colors as any).TITLE_BORDER}`,
      borderTopLeftRadius: config.BORDER_RADIUS - 3,
      borderTopRightRadius: config.BORDER_RADIUS - 3,
      cursor: 'move',
      userSelect: 'none' as const,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: `${(titleBar as any).PADDING_VERTICAL}px ${(titleBar as any).PADDING_HORIZONTAL}px`,
      fontSize: (titleBar as any).FONT_SIZE,
      fontWeight: (titleBar as any).FONT_WEIGHT,
      color: (titleBar as any).COLOR,
      zIndex: 5,
      boxSizing: 'border-box' as const,
      opacity: isClosing ? 0 : (isVisible ? 1 : 0),
      transform: isClosing 
        ? 'translateY(-5px)' 
        : (isVisible ? 'translateY(0)' : 'translateY(-5px)'),
      transition: (isDragging || isResizing)
        ? 'none'
        : 'opacity 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), width 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), height 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
    };
  }, [isClosing, isVisible, isDragging, isResizing, isMaximized, isAnimating, size.width, size.height, customStyles, titleBarColor]);

  const getMainBodyStyles = useMemo(() => {
    const config = DESKTOP_CONFIG.WINDOW_STYLE;
    const colors = customStyles?.colors || config.WINDOW_COLORS;
    const titleBar = customStyles?.titleBar || config.TITLE_BAR;
    const responsive = config.RESPONSIVE;
    
    const fontSize = parseInt((titleBar as any).FONT_SIZE);
    const titleBarHeight = Math.max(
      (titleBar as any).MIN_HEIGHT,
      fontSize + ((titleBar as any).PADDING_VERTICAL * 2)
    );
    
    return {
      position: 'absolute' as const,
      top: 0,
      left: 0,
      width: size.width,
      height: size.height,
      background: (colors as any).BACKGROUND,
      border: `3px solid ${(colors as any).BORDER}`,
      borderRadius: config.BORDER_RADIUS,
      boxShadow: config.SHADOW,
      padding: `${titleBarHeight + responsive.CONTENT_PADDING + 3}px ${responsive.CONTENT_PADDING}px ${responsive.CONTENT_PADDING}px ${responsive.CONTENT_PADDING}px`,
      zIndex: 1,
      boxSizing: 'border-box' as const,
      overflow: 'auto' as const,
      scrollbarWidth: 'none' as const,
      opacity: isClosing ? 0 : (isVisible ? 1 : 0),
      transform: isClosing 
        ? 'translateY(10px)' 
        : (isVisible ? 'translateY(0)' : 'translateY(-10px)'),
      transition: (isDragging || isResizing)
        ? 'none'
        : 'opacity 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), width 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94), height 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      msOverflowStyle: 'none' as const,
    };
  }, [isClosing, isVisible, isDragging, isResizing, isMaximized, isAnimating, size.width, size.height, customStyles]);

  const getControlButtonStyles = useMemo(() => (color: string, index: number) => {
    const config = DESKTOP_CONFIG.WINDOW_STYLE;
    const controlButtons = customStyles?.controlButtons || config.CONTROL_BUTTONS;
    const titleBar = customStyles?.titleBar || config.TITLE_BAR;
    const buttonSize = (controlButtons as any).SIZE;
    const spacing = (controlButtons as any).SPACING;
    
    const startX = (controlButtons as any).POSITION.LEFT;
    
    const fontSize = parseInt((titleBar as any).FONT_SIZE);
    const titleBarHeight = Math.max(
      (titleBar as any).MIN_HEIGHT,
      fontSize + ((titleBar as any).PADDING_VERTICAL * 2)
    );
    const centerY = (titleBarHeight - buttonSize) / 2;
    
    return {
      position: 'absolute' as const,
      top: centerY,
      left: startX + index * (buttonSize + spacing),
      width: buttonSize,
      height: buttonSize,
      borderRadius: '50%',
      background: color,
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '8px',
      color: 'transparent',
      zIndex: 10,
      opacity: isClosing ? 0 : (isVisible ? 1 : 0),
      transform: isClosing 
        ? 'scale(0.8)' 
        : (isVisible ? 'scale(1)' : 'scale(0.8)'),
      transition: isDragging 
        ? 'opacity 0.2s ease'
        : 'opacity 0.2s ease, transform 0.3s ease',
      minWidth: buttonSize,
      minHeight: buttonSize,
      boxSizing: 'border-box' as const,
      outline: 'none',
    };
  }, [isClosing, isVisible, isDragging, customStyles]);

  const getResizeHandleStyles = useMemo(() => (direction: string) => {
    const config = DESKTOP_CONFIG.WINDOW_STYLE;
    const handleSize = config.RESPONSIVE.RESIZE_HANDLE_SIZE;
    
    const baseStyles = {
      position: 'absolute' as const,
      background: 'transparent',
      zIndex: 10,
    };
    
    switch (direction) {
      case 'top':
        return {
          ...baseStyles,
          top: 0,
          left: 0,
          right: 0,
          height: handleSize,
          cursor: 'n-resize',
        };
      case 'bottom':
        return {
          ...baseStyles,
          bottom: 0,
          left: 0,
          right: 0,
          height: handleSize,
          cursor: 'n-resize',
        };
      case 'left':
        return {
          ...baseStyles,
          top: 0,
          left: 0,
          bottom: 0,
          width: handleSize,
          cursor: 'w-resize',
        };
      case 'right':
        return {
          ...baseStyles,
          top: 0,
          right: 0,
          bottom: 0,
          width: handleSize,
          cursor: 'e-resize',
        };
      case 'top-left':
        return {
          ...baseStyles,
          top: 0,
          left: 0,
          width: handleSize,
          height: handleSize,
          cursor: 'nw-resize',
        };
      case 'top-right':
        return {
          ...baseStyles,
          top: 0,
          right: 0,
          width: handleSize,
          height: handleSize,
          cursor: 'ne-resize',
        };
      case 'bottom-left':
        return {
          ...baseStyles,
          bottom: 0,
          left: 0,
          width: handleSize,
          height: handleSize,
          cursor: 'sw-resize',
        };
      case 'bottom-right':
        return {
          ...baseStyles,
          bottom: 0,
          right: 0,
          width: handleSize,
          height: handleSize,
          cursor: 'se-resize',
        };
      default:
        return baseStyles;
    }
  }, []);

  const config = DESKTOP_CONFIG.WINDOW_STYLE;
  const controlButtons = customStyles?.controlButtons || config.CONTROL_BUTTONS;
  const colors = (controlButtons as any).COLORS;

  const handleWindowClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      bringWindowToFront(win.id);
    }
  };

  const handleWindowMouseDown = (e: React.MouseEvent) => {
    // Check if clicking on control buttons or resize handles
    const target = e.target as HTMLElement;
    if (target.tagName === 'BUTTON' || target.classList.contains('resize-handle')) {
      return; // Don't handle dragging for buttons and resize handles
    }
    
    // Only handle dragging if clicking on the window frame itself (not children)
    if (e.target === e.currentTarget) {
      bringWindowToFront(win.id);
      
      if (isMaximized || isAnimating) return;
      
      // Check if we're at the top edge of the desktop grid
      const desktopGridTop = 0;
      const currentY = currentPosRef.current.y;
      
      // If window is at or very close to the top edge, prevent dragging
      if (currentY <= desktopGridTop + 5) {
        console.log('Cannot drag window from top edge of desktop grid');
        return;
      }
      
      const startX = e.clientX;
      const startY = e.clientY;
      const init = { ...currentPosRef.current };
      
      const onMove = (ev: MouseEvent) => {
        setIsDragging(true);
        const newPos = { 
          x: init.x + ev.clientX - startX, 
          y: init.y + ev.clientY - startY 
        };
        
        // Prevent dragging to the very top edge
        const minY = desktopGridTop + 5;
        if (newPos.y < minY) {
          newPos.y = minY;
        }
        
        setPos(newPos);
        currentPosRef.current = newPos;
      };
      
      const onUp = () => {
        setIsDragging(false);
        updateWindowPosition(win.id, currentPosRef.current);
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    }
  };

  const handleClose = () => {
    setIsClosing(true);
    if (onBeforeClose) {
      onBeforeClose();
    }
    
    setTimeout(() => {
      closeWindow(win.id);
    }, 300);
  };

  const handleMaximize = () => {
    if (isAnimating) return;
    
    setIsAnimating(true);
    
    if (isMaximized) {
      setSize(originalSize);
      setPos(originalPos);
      setIsMaximized(false);
    } else {
      setOriginalSize({ ...size });
      setOriginalPos({ ...pos });
      
      setSize({ width: window.innerWidth, height: window.innerHeight });
      setPos({ x: 0, y: 0 });
      setIsMaximized(true);
    }
    
    setTimeout(() => {
      setIsAnimating(false);
    }, 400);
  };

  return (
    <div ref={ref} style={windowStyles} onClick={handleWindowClick} onMouseDown={handleWindowMouseDown} data-window-draggable="true">
      <div onMouseDown={handleTitleMouseDown} style={getTitleBarStyles}>
        <span>{win.title}</span>
      </div>
      
      <button 
        style={getControlButtonStyles(colors.CLOSE, 0)}
        onClick={handleClose}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = '0.8';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = '1';
        }}
      >
        ×
      </button>
      <button 
        style={getControlButtonStyles(colors.MINIMIZE, 1)}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = '0.8';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = '1';
        }}
      >
        −
      </button>
      <button 
        style={{
          ...getControlButtonStyles(colors.MAXIMIZE, 2),
          opacity: isAnimating ? '0.6' : '1',
          cursor: isAnimating ? 'not-allowed' : 'pointer',
        }}
        onClick={handleMaximize}
        disabled={isAnimating}
        onMouseEnter={(e) => {
          if (!isAnimating) {
            e.currentTarget.style.opacity = '0.8';
          }
        }}
        onMouseLeave={(e) => {
          if (!isAnimating) {
            e.currentTarget.style.opacity = '1';
          }
        }}
      >
        {isMaximized ? '❐' : '□'}
      </button>
      
      <div 
        className="hidden-scrollbar"
        style={getMainBodyStyles}
      >
        {children}
      </div>
      
      {!isMaximized && (
        <>
          <div 
            className="resize-handle"
            onMouseDown={(e) => handleResizeMouseDown(e, 'top')}
            style={getResizeHandleStyles('top')}
          />
          <div 
            className="resize-handle"
            onMouseDown={(e) => handleResizeMouseDown(e, 'bottom')}
            style={getResizeHandleStyles('bottom')}
          />
          <div 
            className="resize-handle"
            onMouseDown={(e) => handleResizeMouseDown(e, 'left')}
            style={getResizeHandleStyles('left')}
          />
          <div 
            className="resize-handle"
            onMouseDown={(e) => handleResizeMouseDown(e, 'right')}
            style={getResizeHandleStyles('right')}
          />
          <div 
            className="resize-handle"
            onMouseDown={(e) => handleResizeMouseDown(e, 'top-left')}
            style={getResizeHandleStyles('top-left')}
          />
          <div 
            className="resize-handle"
            onMouseDown={(e) => handleResizeMouseDown(e, 'top-right')}
            style={getResizeHandleStyles('top-right')}
          />
          <div 
            className="resize-handle"
            onMouseDown={(e) => handleResizeMouseDown(e, 'bottom-left')}
            style={getResizeHandleStyles('bottom-left')}
          />
          <div 
            className="resize-handle"
            onMouseDown={(e) => handleResizeMouseDown(e, 'bottom-right')}
            style={getResizeHandleStyles('bottom-right')}
          />
        </>
      )}
    </div>
  );
}
