"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';

interface Tool {
  id: string;
  name: string;
  image: string;
  x: number;
  y: number;
  vx: number; // velocity x
  vy: number; // velocity y
  rotation: number;
  rotationSpeed: number;
  scale: number;
  opacity: number;
  isDragging: boolean;
  dragOffset: { x: number; y: number };
  originalX: number;
  originalY: number;
  isRespawned: boolean;
}

interface FallingToolsProps {
  isActive: boolean;
  containerWidth: number;
  containerHeight: number;
  onAnimationComplete: () => void;
}

const TOOLS = [
  { id: 'eraser', name: 'Eraser', image: '/images/Misc/pencilcase/eraser.png' },
  { id: 'glue', name: 'Glue', image: '/images/Misc/pencilcase/glue.png' },
  { id: 'pen1', name: 'Pen 1', image: '/images/Misc/pencilcase/pen_1.png' },
  { id: 'pen2', name: 'Pen 2', image: '/images/Misc/pencilcase/pen_2.png' },
  { id: 'pencil1', name: 'Pencil 1', image: '/images/Misc/pencilcase/pencil_1.png' },
  { id: 'pencil2', name: 'Pencil 2', image: '/images/Misc/pencilcase/pencil_2.png' },
  { id: 'ruler', name: 'Ruler', image: '/images/Misc/pencilcase/ruler.png' },
];

const GRAVITY = 0.5;
const BOUNCE_DAMPING = 0.3;
const FRICTION = 0.95;
const MIN_VELOCITY = 0.05;

export default function FallingTools({ isActive, containerWidth, containerHeight, onAnimationComplete }: FallingToolsProps) {
  const [tools, setTools] = useState<Tool[]>([]);
  const animationRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const [draggedTool, setDraggedTool] = useState<string | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  const createTool = useCallback((index: number, currentWidth?: number): Tool => {
    const toolData = TOOLS[index];
    const width = currentWidth || containerWidth;
    const startX = width / 2 + (Math.random() - 0.5) * 100;
    const startY = 50;
    
    return {
      id: `${toolData.id}-${Date.now()}-${index}`,
      name: toolData.name,
      image: toolData.image,
      x: startX,
      y: startY,
      vx: (Math.random() - 0.5) * 8, // random horizontal velocity
      vy: Math.random() * 2, // small initial downward velocity
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      scale: 0.8 + Math.random() * 0.4, // random scale between 0.8-1.2
      opacity: 1,
      isDragging: false,
      dragOffset: { x: 0, y: 0 },
      originalX: startX,
      originalY: startY,
      isRespawned: false,
    };
  }, []);

  // Get actual container bounds
  const getActualContainerBounds = useCallback(() => {
    const container = document.querySelector('[data-misc-container]') as HTMLElement;
    if (!container) return { width: containerWidth, height: containerHeight };
    
    const rect = container.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  }, [containerWidth, containerHeight]);

  // Check if point is outside container bounds
  const isOutsideContainer = useCallback((x: number, y: number) => {
    const bounds = getActualContainerBounds();
    return x < 0 || x > bounds.width || y < 0 || y > bounds.height;
  }, [getActualContainerBounds]);

  // Respawn tool at random position in container with smooth animation
  const respawnTool = useCallback((toolId: string) => {
    const bounds = getActualContainerBounds();
    const newX = Math.random() * (bounds.width - 20) + 10;
    const newY = 50;
    const targetScale = 0.8 + Math.random() * 0.4;
    
    setTools(prevTools => 
      prevTools.map(tool => 
        tool.id === toolId 
          ? {
              ...tool,
              x: newX,
              y: newY,
              vx: 0,
              vy: 0,
              rotation: Math.random() * 360,
              rotationSpeed: 0,
              scale: 0.1, // Start small
              opacity: 0, // Start invisible
              isDragging: false,
              isRespawned: true,
            }
          : tool
      )
    );
    
    // Smooth animation with multiple steps
    let step = 0;
    const animateRespawn = () => {
      step += 0.1;
      const progress = Math.min(step, 1);
      
      setTools(prevTools => 
        prevTools.map(tool => 
          tool.id === toolId 
            ? {
                ...tool,
                scale: 0.1 + (targetScale - 0.1) * progress,
                opacity: progress,
              }
            : tool
        )
      );
      
      if (progress < 1) {
        requestAnimationFrame(animateRespawn);
      }
    };
    
    requestAnimationFrame(animateRespawn);
  }, [getActualContainerBounds]);

  const updateTools = useCallback(() => {
    setTools(prevTools => {
      const newTools = prevTools.map(tool => {
        // Skip physics for dragged tools
        if (tool.isDragging) {
          return tool;
        }

        let newX = tool.x + tool.vx;
        let newY = tool.y + tool.vy;
        let newVx = tool.vx * FRICTION;
        let newVy = tool.vy + GRAVITY;
        let newRotation = tool.rotation + tool.rotationSpeed;
        let newOpacity = tool.opacity;
        let newScale = tool.scale;

        // Check if tool is outside container
        if (isOutsideContainer(newX, newY)) {
          // Shrink and fade out
          newScale = Math.max(0.1, tool.scale - 0.05);
          newOpacity = Math.max(0, tool.opacity - 0.1);
          
          // If fully shrunk, respawn
          if (newScale <= 0.1 || newOpacity <= 0) {
            setTimeout(() => respawnTool(tool.id), 500);
            return tool; // Keep current tool until respawn
          }
        } else {
          // Normal physics inside container
          const bounds = getActualContainerBounds();
          
          // Bounce off walls - use smaller margins for more space
          if (newX < 10 || newX > bounds.width - 10) {
            newX = Math.max(10, Math.min(bounds.width - 10, newX));
            newVx *= -BOUNCE_DAMPING;
          }

          // Bounce off bottom - use smaller margin for more space
          if (newY > bounds.height - 20) {
            newY = bounds.height - 20;
            newVy *= -BOUNCE_DAMPING;
            
            // Stop if velocity is very small after bounce
            if (Math.abs(newVy) < 0.5) {
              newVy = 0;
              newVx = 0;
              newRotation = tool.rotation;
              tool.rotationSpeed = 0;
            }
          }

          // Stop very slow tools
          if (Math.abs(newVx) < MIN_VELOCITY && Math.abs(newVy) < MIN_VELOCITY && newY >= bounds.height - 20) {
            newVx = 0;
            newVy = 0;
            newRotation = tool.rotation;
            tool.rotationSpeed = 0;
          }

          // Keep opacity at 1 when tools are moving or stopped
          if (Math.abs(newVx) < MIN_VELOCITY && Math.abs(newVy) < MIN_VELOCITY && newY >= bounds.height - 20) {
            newOpacity = 1; // Keep full opacity when stopped
          }
        }

        return {
          ...tool,
          x: newX,
          y: newY,
          vx: newVx,
          vy: newVy,
          rotation: newRotation,
          rotationSpeed: tool.rotationSpeed,
          scale: newScale,
          opacity: newOpacity,
        };
      });

      return newTools;
    });
  }, [isOutsideContainer, respawnTool, getActualContainerBounds]);

  // Drag handlers
  const handleMouseDown = useCallback((e: React.MouseEvent, toolId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const tool = tools.find(t => t.id === toolId);
    if (!tool) return;
    
    // Get container bounds for accurate positioning
    const container = document.querySelector('[data-misc-container]') as HTMLElement;
    if (!container) return;
    
    const containerRect = container.getBoundingClientRect();
    
    // Calculate offset from current tool position to mouse position
    const offset = {
      x: e.clientX - containerRect.left - tool.x,
      y: e.clientY - containerRect.top - tool.y
    };
    
    setTools(prevTools => 
      prevTools.map(t => 
        t.id === toolId 
          ? {
              ...t,
              isDragging: true,
              dragOffset: offset,
              vx: 0,
              vy: 0,
              rotationSpeed: 0,
            }
          : t
      )
    );
    
    setDraggedTool(toolId);
    setMousePosition({ x: e.clientX, y: e.clientY });
  }, [tools]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!draggedTool) return;
    
    setMousePosition({ x: e.clientX, y: e.clientY });
    
    // Get container bounds
    const container = document.querySelector('[data-misc-container]') as HTMLElement;
    if (!container) return;
    
    const containerRect = container.getBoundingClientRect();
    
    setTools(prevTools => 
      prevTools.map(tool => 
        tool.id === draggedTool 
          ? {
              ...tool,
              x: e.clientX - containerRect.left - tool.dragOffset.x,
              y: e.clientY - containerRect.top - tool.dragOffset.y,
            }
          : tool
      )
    );
  }, [draggedTool]);

  const handleMouseUp = useCallback(() => {
    if (!draggedTool) return;
    
    setTools(prevTools => 
      prevTools.map(tool => 
        tool.id === draggedTool 
          ? {
              ...tool,
              isDragging: false,
              // Add some velocity based on drag speed
              vx: (mousePosition.x - tool.x) * 0.1,
              vy: (mousePosition.y - tool.y) * 0.1,
            }
          : tool
      )
    );
    
    setDraggedTool(null);
  }, [draggedTool, mousePosition]);

  // Global mouse event listeners
  useEffect(() => {
    if (draggedTool) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggedTool, handleMouseMove, handleMouseUp]);

  const animate = useCallback(() => {
    updateTools();
    animationRef.current = requestAnimationFrame(animate);
  }, [updateTools]);

  // Start animation when active
  useEffect(() => {
    if (isActive) {
      startTimeRef.current = Date.now();
      
      // Create tools with staggered timing
      TOOLS.forEach((_, index) => {
        setTimeout(() => {
          setTools(prev => [...prev, createTool(index, containerWidth)]);
        }, index * 150); // 150ms delay between each tool
      });

      animationRef.current = requestAnimationFrame(animate);
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      setTools([]);
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, animate]);

  // Check if animation should complete
  useEffect(() => {
    if (isActive && tools.length > 0) {
      const bounds = getActualContainerBounds();
      const allStopped = tools.every(tool => 
        Math.abs(tool.vx) < MIN_VELOCITY && 
        Math.abs(tool.vy) < MIN_VELOCITY && 
        tool.y >= bounds.height - 20
      );
      
      if (allStopped) {
        setTimeout(() => {
          onAnimationComplete();
        }, 1000); // Wait 1 second before completing
      }
    }
  }, [tools, isActive, getActualContainerBounds, onAnimationComplete]);

  if (!isActive || tools.length === 0) {
    return null;
  }

  return (
    <div style={{
      position: 'absolute',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      pointerEvents: 'none', // Allow clicks to pass through to underlying elements
      zIndex: 1000,
      overflow: 'hidden',
    }}>
      {tools.map(tool => (
        <div
          key={tool.id}
          style={{
            position: 'absolute',
            left: tool.x - 20,
            top: tool.y - 20,
            width: '40px',
            height: '40px',
            transform: `rotate(${tool.rotation}deg) scale(${tool.scale})`,
            opacity: tool.opacity,
            transition: tool.isDragging ? 'none' : 'transform 0.1s ease, opacity 0.3s ease, scale 0.3s ease',
            cursor: tool.isDragging ? 'grabbing' : 'grab',
            zIndex: tool.isDragging ? 1001 : 1000,
          }}
          onMouseDown={(e) => handleMouseDown(e, tool.id)}
          data-falling-tool="true"
        >
          <img
            src={tool.image}
            alt={tool.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))',
              pointerEvents: 'auto',
            }}
            draggable={false}
          />
        </div>
      ))}
    </div>
  );
}