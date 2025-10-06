"use client";

import React, { useEffect, useRef, useState } from "react";
import { renderToString } from "react-dom/server";
import { MISCELLANEOUS_CONFIG } from "@/config";

interface Icon {
  x: number;
  y: number;
  z: number;
  scale: number;
  opacity: number;
  id: number;
}

interface IconCloudProps {
  icons?: React.ReactNode[];
  images?: string[];
  onIconClick?: (iconIndex: number) => void;
  onIconDoubleClick?: (iconIndex: number) => void;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function IconCloud({ icons, images, onIconClick, onIconDoubleClick }: IconCloudProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [iconPositions, setIconPositions] = useState<Icon[]>([]);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [stableRotation, setStableRotation] = useState({ x: 0, y: 0 });
  const [stableVelocity, setStableVelocity] = useState({ x: 0, y: 0 });
  const [lastClickTime, setLastClickTime] = useState(0);
  const [lastClickedIcon, setLastClickedIcon] = useState<number | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [targetRotation, setTargetRotation] = useState<{
    x: number;
    y: number;
    startX: number;
    startY: number;
    distance: number;
    startTime: number;
    duration: number;
  } | null>(null);
  const animationFrameRef = useRef<number>();
  const rotationRef = useRef(rotation);
  const iconCanvasesRef = useRef<HTMLCanvasElement[]>([]);
  const imagesLoadedRef = useRef<boolean[]>([]);

  // Create icon canvases once when icons/images change
  useEffect(() => {
    if (!icons && !images) return;

    const items = icons || images || [];
    imagesLoadedRef.current = new Array(items.length).fill(false);

    const newIconCanvases = items.map((item, index) => {
      const offscreen = document.createElement("canvas");
      offscreen.width = MISCELLANEOUS_CONFIG.ICON_CLOUD.SPHERE.ICON_SIZE;
      offscreen.height = MISCELLANEOUS_CONFIG.ICON_CLOUD.SPHERE.ICON_SIZE;
      const offCtx = offscreen.getContext("2d");

      if (offCtx) {
        if (images) {
          // Handle image URLs directly
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.src = items[index] as string;
          img.onload = () => {
            offCtx.clearRect(0, 0, offscreen.width, offscreen.height);

            // Create circular clipping path
            const center = MISCELLANEOUS_CONFIG.ICON_CLOUD.SPHERE.ICON_SIZE / 2;
            const radius = center;
            offCtx.beginPath();
            offCtx.arc(center, center, radius, 0, Math.PI * 2);
            offCtx.closePath();
            offCtx.clip();

            // Draw the image
            offCtx.drawImage(img, 0, 0, MISCELLANEOUS_CONFIG.ICON_CLOUD.SPHERE.ICON_SIZE, MISCELLANEOUS_CONFIG.ICON_CLOUD.SPHERE.ICON_SIZE);

            imagesLoadedRef.current[index] = true;
          };
        } else {
          // Handle SVG icons
          offCtx.scale(0.4, 0.4);
          const svgString = renderToString(item as React.ReactElement);
          const img = new Image();
          img.src = "data:image/svg+xml;base64," + btoa(svgString);
          img.onload = () => {
            offCtx.clearRect(0, 0, offscreen.width, offscreen.height);
            offCtx.drawImage(img, 0, 0);
            imagesLoadedRef.current[index] = true;
          };
        }
      }
      return offscreen;
    });

    iconCanvasesRef.current = newIconCanvases;
  }, [icons, images]);

  // Generate initial icon positions on a sphere
  useEffect(() => {
    const items = icons || images || [];
    const newIcons: Icon[] = [];
    const numIcons = items.length || 20;

    // Fibonacci sphere parameters
    const offset = 2 / numIcons;
    const increment = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < numIcons; i++) {
      const y = i * offset - 1 + offset / 2;
      const r = Math.sqrt(1 - y * y);
      const phi = i * increment;

      const x = Math.cos(phi) * r;
      const z = Math.sin(phi) * r;

      newIcons.push({
        x: x * MISCELLANEOUS_CONFIG.ICON_CLOUD.SPHERE.RADIUS,
        y: y * MISCELLANEOUS_CONFIG.ICON_CLOUD.SPHERE.RADIUS,
        z: z * MISCELLANEOUS_CONFIG.ICON_CLOUD.SPHERE.RADIUS,
        scale: 1,
        opacity: 1,
        id: i,
      });
    }
    setIconPositions(newIcons);
  }, [icons, images]);

  // Handle mouse events
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || !canvasRef.current) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;

    iconPositions.forEach((icon) => {
      const cosX = Math.cos(rotationRef.current.x);
      const sinX = Math.sin(rotationRef.current.x);
      const cosY = Math.cos(rotationRef.current.y);
      const sinY = Math.sin(rotationRef.current.y);

      const rotatedX = icon.x * cosY - icon.z * sinY;
      const rotatedZ = icon.x * sinY + icon.z * cosY;
      const rotatedY = icon.y * cosX + rotatedZ * sinX;

      const screenX = canvasRef.current!.width / 2 + rotatedX;
      const screenY = canvasRef.current!.height / 2 + rotatedY;

      const scale = (rotatedZ + MISCELLANEOUS_CONFIG.ICON_CLOUD.VISUAL.SCALE_FACTOR) / (MISCELLANEOUS_CONFIG.ICON_CLOUD.VISUAL.SCALE_FACTOR * 1.5);
      const radius = (MISCELLANEOUS_CONFIG.ICON_CLOUD.SPHERE.ICON_SIZE / 2) * scale;
      const dx = x - screenX;
      const dy = y - screenY;

      if (dx * dx + dy * dy < radius * radius) {
        const currentTime = performance.now();
        const isDoubleClick = currentTime - lastClickTime < 300 && lastClickedIcon === icon.id;
        
        console.log('Icon clicked:', {
          iconId: icon.id,
          currentTime,
          lastClickTime,
          timeDiff: currentTime - lastClickTime,
          lastClickedIcon,
          isDoubleClick,
          hasOnIconDoubleClick: !!onIconDoubleClick,
          hasOnIconClick: !!onIconClick
        });
        
        if (isDoubleClick && onIconDoubleClick) {
          // Double click detected - don't start dragging or centering
          console.log('Double click detected on icon:', icon.id);
          onIconDoubleClick(icon.id);
          setLastClickTime(currentTime);
          setLastClickedIcon(icon.id);
          return;
        } else if (onIconClick) {
          // Single click
          onIconClick(icon.id);
        }
        
        setLastClickTime(currentTime);
        setLastClickedIcon(icon.id);
        
        const targetX = -Math.atan2(
          icon.y,
          Math.sqrt(icon.x * icon.x + icon.z * icon.z),
        );
        const targetY = Math.atan2(icon.x, icon.z);

        const currentX = rotationRef.current.x;
        const currentY = rotationRef.current.y;
        const distance = Math.sqrt(
          Math.pow(targetX - currentX, 2) + Math.pow(targetY - currentY, 2),
        );

        const duration = Math.min(2000, Math.max(800, distance * 1000));

        setTargetRotation({
          x: targetX,
          y: targetY,
          startX: currentX,
          startY: currentY,
          distance,
          startTime: performance.now(),
          duration,
        });
        return;
      }
    });

    setIsDragging(true);
    setLastMousePos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (rect) {
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setMousePos({ x, y });
    }

    if (isDragging) {
      const deltaX = e.clientX - lastMousePos.x;
      const deltaY = e.clientY - lastMousePos.y;

      // Smooth drag with momentum
      const sensitivity = MISCELLANEOUS_CONFIG.ICON_CLOUD.INTERACTION.DRAG_SENSITIVITY;
      const momentum = 0.8; // Momentum factor for smooth dragging
      
      // Apply momentum to velocity
      stableVelocity.x = stableVelocity.x * momentum + deltaY * sensitivity;
      stableVelocity.y = stableVelocity.y * momentum + deltaX * sensitivity;
      
      // Apply velocity to rotation
      rotationRef.current = {
        x: rotationRef.current.x + stableVelocity.x,
        y: rotationRef.current.y + stableVelocity.y,
      };

      setLastMousePos({ x: e.clientX, y: e.clientY });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    
    // If hovering, snap to nearest icon
    if (isHovering) {
      snapToNearestIcon();
    }
  };

  const handleMouseEnter = () => {
    setIsHovering(true);
    // Save current rotation and velocity as stable state
    setStableRotation({ ...rotationRef.current });
    setStableVelocity({ x: 0, y: 0 }); // Reset velocity when entering hover
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    setIsDragging(false);
    // Restore stable rotation with smooth transition
    setTargetRotation({
      x: stableRotation.x,
      y: stableRotation.y,
      startX: rotationRef.current.x,
      startY: rotationRef.current.y,
      distance: Math.sqrt(
        Math.pow(stableRotation.x - rotationRef.current.x, 2) + 
        Math.pow(stableRotation.y - rotationRef.current.y, 2)
      ),
      startTime: performance.now(),
      duration: 1500, // Longer duration for smoother transition
    });
    // Reset velocity to stable state
    setStableVelocity({ x: 0, y: 0 });
  };

  const snapToNearestIcon = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    let nearestIcon = null;
    let minDistance = Infinity;

    iconPositions.forEach((icon) => {
      const cosX = Math.cos(rotationRef.current.x);
      const sinX = Math.sin(rotationRef.current.x);
      const cosY = Math.cos(rotationRef.current.y);
      const sinY = Math.sin(rotationRef.current.y);

      const rotatedX = icon.x * cosY - icon.z * sinY;
      const rotatedZ = icon.x * sinY + icon.z * cosY;
      const rotatedY = icon.y * cosX + rotatedZ * sinX;

      const screenX = centerX + rotatedX;
      const screenY = centerY + rotatedY;

      const distance = Math.sqrt(
        Math.pow(screenX - centerX, 2) + Math.pow(screenY - centerY, 2)
      );

      if (distance < minDistance) {
        minDistance = distance;
        nearestIcon = icon;
      }
    });

    if (nearestIcon) {
      const targetX = -Math.atan2(
        nearestIcon.y,
        Math.sqrt(nearestIcon.x * nearestIcon.x + nearestIcon.z * nearestIcon.z),
      );
      const targetY = Math.atan2(nearestIcon.x, nearestIcon.z);

      setTargetRotation({
        x: targetX,
        y: targetY,
        startX: rotationRef.current.x,
        startY: rotationRef.current.y,
        distance: Math.sqrt(
          Math.pow(targetX - rotationRef.current.x, 2) + 
          Math.pow(targetY - rotationRef.current.y, 2)
        ),
        startTime: performance.now(),
        duration: 800,
      });
    }
  };

  // Animation and rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const maxDistance = Math.sqrt(centerX * centerX + centerY * centerY);
      const dx = mousePos.x - centerX;
      const dy = mousePos.y - centerY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // Initialize stable state on first render
      if (!isInitialized) {
        setStableRotation({ ...rotationRef.current });
        setStableVelocity({ x: 0, y: 0 });
        setIsInitialized(true);
      }

      if (targetRotation) {
        const elapsed = performance.now() - targetRotation.startTime;
        const progress = Math.min(1, elapsed / targetRotation.duration);
        const easedProgress = easeOutCubic(progress);

        rotationRef.current = {
          x: targetRotation.startX + (targetRotation.x - targetRotation.startX) * easedProgress,
          y: targetRotation.startY + (targetRotation.y - targetRotation.startY) * easedProgress,
        };

        if (progress >= 1) {
          setTargetRotation(null);
          // Update stable rotation after target rotation completes
          if (!isHovering) {
            setStableRotation({ ...rotationRef.current });
          }
        }
      } else if (!isDragging && !isHovering) {
        // Auto-rotation with smooth velocity
        const baseSpeed = MISCELLANEOUS_CONFIG.ICON_CLOUD.INTERACTION.AUTO_ROTATION_SPEED;
        const maxSpeed = MISCELLANEOUS_CONFIG.ICON_CLOUD.INTERACTION.MAX_AUTO_SPEED;
        const distanceFactor = Math.min(distance / maxDistance, 1);
        const speed = Math.min(baseSpeed + distanceFactor * maxSpeed, maxSpeed);
        
        // Apply velocity with damping
        const damping = 0.95;
        stableVelocity.x = stableVelocity.x * damping + (dy / canvas.height) * speed * 0.1;
        stableVelocity.y = stableVelocity.y * damping + (dx / canvas.width) * speed * 0.1;
        
        // Apply velocity to rotation
        rotationRef.current = {
          x: rotationRef.current.x + stableVelocity.x,
          y: rotationRef.current.y + stableVelocity.y,
        };
        
        // Keep rotation within bounds
        rotationRef.current.x = ((rotationRef.current.x % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        rotationRef.current.y = ((rotationRef.current.y % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      }

      iconPositions.forEach((icon, index) => {
        const cosX = Math.cos(rotationRef.current.x);
        const sinX = Math.sin(rotationRef.current.x);
        const cosY = Math.cos(rotationRef.current.y);
        const sinY = Math.sin(rotationRef.current.y);

        const rotatedX = icon.x * cosY - icon.z * sinY;
        const rotatedZ = icon.x * sinY + icon.z * cosY;
        const rotatedY = icon.y * cosX + rotatedZ * sinX;

        const scale = (rotatedZ + MISCELLANEOUS_CONFIG.ICON_CLOUD.VISUAL.SCALE_FACTOR) / (MISCELLANEOUS_CONFIG.ICON_CLOUD.VISUAL.SCALE_FACTOR * 1.5);
        const opacity = Math.max(
          MISCELLANEOUS_CONFIG.ICON_CLOUD.VISUAL.MIN_OPACITY, 
          Math.min(
            MISCELLANEOUS_CONFIG.ICON_CLOUD.VISUAL.MAX_OPACITY, 
            (rotatedZ + MISCELLANEOUS_CONFIG.ICON_CLOUD.VISUAL.OPACITY_FACTOR) / (MISCELLANEOUS_CONFIG.ICON_CLOUD.VISUAL.OPACITY_FACTOR * 1.33)
          )
        );

        ctx.save();
        ctx.translate(
          canvas.width / 2 + rotatedX,
          canvas.height / 2 + rotatedY,
        );
        ctx.scale(scale, scale);
        ctx.globalAlpha = opacity;

        if (icons || images) {
          // Only try to render icons/images if they exist
          if (
            iconCanvasesRef.current[index] &&
            imagesLoadedRef.current[index]
          ) {
            const iconSize = MISCELLANEOUS_CONFIG.ICON_CLOUD.SPHERE.ICON_SIZE;
            ctx.drawImage(iconCanvasesRef.current[index], -iconSize/2, -iconSize/2, iconSize, iconSize);
          }
        } else {
          // Show numbered circles if no icons/images are provided
          ctx.beginPath();
          ctx.arc(0, 0, 20, 0, Math.PI * 2);
          ctx.fillStyle = "#4444ff";
          ctx.fill();
          ctx.fillStyle = "white";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.font = "16px Arial";
          ctx.fillText(`${icon.id + 1}`, 0, 0);
        }

        ctx.restore();
      });

      // Draw chooser overlay when hovering
      if (isHovering) {
        drawChooser(ctx, centerX, centerY);
      }

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [icons, images, iconPositions, isDragging, mousePos, targetRotation, isHovering, isInitialized, stableVelocity]);

  const drawChooser = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number) => {
    const size = 55;
    const cornerSize = 10;
    const lineWidth = 2;
    
    ctx.save();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    
    // Top-left corner
    ctx.beginPath();
    ctx.moveTo(centerX - size/2, centerY - size/2 + cornerSize);
    ctx.lineTo(centerX - size/2, centerY - size/2);
    ctx.lineTo(centerX - size/2 + cornerSize, centerY - size/2);
    ctx.stroke();
    
    // Top-right corner
    ctx.beginPath();
    ctx.moveTo(centerX + size/2 - cornerSize, centerY - size/2);
    ctx.lineTo(centerX + size/2, centerY - size/2);
    ctx.lineTo(centerX + size/2, centerY - size/2 + cornerSize);
    ctx.stroke();
    
    // Bottom-right corner
    ctx.beginPath();
    ctx.moveTo(centerX + size/2, centerY + size/2 - cornerSize);
    ctx.lineTo(centerX + size/2, centerY + size/2);
    ctx.lineTo(centerX + size/2 - cornerSize, centerY + size/2);
    ctx.stroke();
    
    // Bottom-left corner
    ctx.beginPath();
    ctx.moveTo(centerX - size/2 + cornerSize, centerY + size/2);
    ctx.lineTo(centerX - size/2, centerY + size/2);
    ctx.lineTo(centerX - size/2, centerY + size/2 - cornerSize);
    ctx.stroke();
    
    ctx.restore();
  };

  return (
    <canvas
      ref={canvasRef}
      width={MISCELLANEOUS_CONFIG.ICON_CLOUD.CANVAS.WIDTH}
      height={MISCELLANEOUS_CONFIG.ICON_CLOUD.CANVAS.HEIGHT}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="rounded-lg"
      aria-label="Interactive 3D Icon Cloud"
      role="img"
    />
  );
}
