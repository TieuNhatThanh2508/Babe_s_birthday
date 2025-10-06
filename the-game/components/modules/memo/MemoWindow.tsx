"use client";

import { useState, useEffect, useRef } from "react";
import { useGame } from "@/hooks/useGame";
import { MEMO_CONFIG } from "@/config/memoConfig";

// Sticker type definition
interface Sticker {
  id: string;
  src: string;
  position: { x: number; y: number };
  size: number;
  baseRotation: number;
  flickRotation: number;
}

interface MemoWindowProps {
  win: { id: string; title: string; app: string };
  onBeforeClose?: React.MutableRefObject<(() => void) | undefined>;
}

export default function MemoWindow({ win, onBeforeClose }: MemoWindowProps) {
  const { getWindowState, updateWindowState } = useGame();
  const windowId = win.id;
  
  // Get persistent state or use defaults
  const persistentState = getWindowState(windowId);
  const [message, setMessage] = useState(() => persistentState.message || "");

  // Use ref to track current state for immediate saving
  const currentStateRef = useRef({ message: persistentState.message || "" });
  const isInitialized = useRef(false);

  // Stickers state
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const flickIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Utility functions for stickers
  const getRandomStickerImages = (): string[] => {
    const { IMAGES, COUNT_RANGE } = MEMO_CONFIG.STICKERS;
    const count = Math.floor(Math.random() * (COUNT_RANGE.max - COUNT_RANGE.min + 1)) + COUNT_RANGE.min;
    
    // Randomly select unique images
    const shuffled = [...IMAGES].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  const getRandomPosition = (existingStickers: Sticker[]): { x: number; y: number } => {
    const { POSITION_CONSTRAINTS } = MEMO_CONFIG.STICKERS;
    const { MIN_STICKER_DISTANCE, INVISIBLE_SQUARE } = POSITION_CONSTRAINTS;
    
    // If no existing stickers, place first one randomly
    if (existingStickers.length === 0) {
      const edge = Math.floor(Math.random() * 4);
      return getPositionOnEdge(edge, INVISIBLE_SQUARE);
    }
    
    // Try to place sticker on each edge systematically
    const edges = [0, 1, 2, 3]; // top, right, bottom, left
    const shuffledEdges = [...edges].sort(() => 0.5 - Math.random());
    
    for (const edge of shuffledEdges) {
      // Try multiple positions on this edge
      for (let i = 0; i < 10; i++) {
        const position = getPositionOnEdge(edge, INVISIBLE_SQUARE);
        
        // Check if position is far enough from existing stickers
        const isFarEnough = existingStickers.every(sticker => {
          const distance = Math.sqrt(
            Math.pow(position.x - sticker.position.x, 2) + Math.pow(position.y - sticker.position.y, 2)
          );
          return distance >= MIN_STICKER_DISTANCE;
        });
        
        if (isFarEnough) {
          return position;
        }
      }
    }
    
    // Fallback: find the best available position
    return findBestAvailablePosition(existingStickers, INVISIBLE_SQUARE, MIN_STICKER_DISTANCE);
  };

  const getPositionOnEdge = (edge: number, square: any): { x: number; y: number } => {
    const EDGE_DISTANCE = 5;
    
    switch (edge) {
      case 0: // Top edge
        return {
          x: Math.random() * (square.right - square.left) + square.left,
          y: square.top - EDGE_DISTANCE - Math.random() * 10
        };
      case 1: // Right edge
        return {
          x: square.right + EDGE_DISTANCE + Math.random() * 10,
          y: Math.random() * (square.bottom - square.top) + square.top
        };
      case 2: // Bottom edge
        return {
          x: Math.random() * (square.right - square.left) + square.left,
          y: square.bottom + EDGE_DISTANCE + Math.random() * 10
        };
      case 3: // Left edge
        return {
          x: square.left - EDGE_DISTANCE - Math.random() * 10,
          y: Math.random() * (square.bottom - square.top) + square.top
        };
      default:
        return { x: 0, y: 0 };
    }
  };

  const findBestAvailablePosition = (existingStickers: Sticker[], square: any, minDistance: number): { x: number; y: number } => {
    // Generate grid of potential positions around the square
    const positions: { x: number; y: number; score: number }[] = [];
    
    // Top edge positions
    for (let x = square.left; x <= square.right; x += 20) {
      positions.push({ x, y: square.top - 10, score: 0 });
    }
    
    // Right edge positions
    for (let y = square.top; y <= square.bottom; y += 20) {
      positions.push({ x: square.right + 10, y, score: 0 });
    }
    
    // Bottom edge positions
    for (let x = square.left; x <= square.right; x += 20) {
      positions.push({ x, y: square.bottom + 10, score: 0 });
    }
    
    // Left edge positions
    for (let y = square.top; y <= square.bottom; y += 20) {
      positions.push({ x: square.left - 10, y, score: 0 });
    }
    
    // Calculate score for each position (higher score = better position)
    positions.forEach(pos => {
      let minDistToExisting = Infinity;
      existingStickers.forEach(sticker => {
        const distance = Math.sqrt(
          Math.pow(pos.x - sticker.position.x, 2) + Math.pow(pos.y - sticker.position.y, 2)
        );
        minDistToExisting = Math.min(minDistToExisting, distance);
      });
      pos.score = minDistToExisting;
    });
    
    // Sort by score (highest first) and return the best position
    positions.sort((a, b) => b.score - a.score);
    return positions[0] || { x: square.left - 10, y: square.top - 10 };
  };

  const generateStickers = (): Sticker[] => {
    const images = getRandomStickerImages();
    const { SIZE_RANGE, ROTATION_RANGE } = MEMO_CONFIG.STICKERS;
    const stickers: Sticker[] = [];
    
    images.forEach((src, index) => {
      const sticker: Sticker = {
        id: `sticker-${Date.now()}-${index}`,
        src,
        position: getRandomPosition(stickers), // Pass existing stickers to avoid overlap
        size: Math.random() * (SIZE_RANGE.max - SIZE_RANGE.min) + SIZE_RANGE.min,
        baseRotation: Math.random() * (ROTATION_RANGE.max - ROTATION_RANGE.min) + ROTATION_RANGE.min,
        flickRotation: 0
      };
      stickers.push(sticker);
    });
    
    return stickers;
  };

  // Update ref whenever state changes
  useEffect(() => {
    currentStateRef.current = { message };
  }, [message]);

  // Save state whenever it changes (but avoid initial render)
  useEffect(() => {
    if (!isInitialized.current) {
      isInitialized.current = true;
      return;
    }
    
    // Save current state
    updateWindowState(windowId, { message });
  }, [message, windowId]); // Remove updateWindowState from dependencies

  // Expose save function to parent component
  useEffect(() => {
    if (onBeforeClose) {
      onBeforeClose.current = () => {
        updateWindowState(windowId, currentStateRef.current);
      };
    }
  }, [windowId, onBeforeClose]); // Remove updateWindowState from dependencies

  // Generate stickers on component mount
  useEffect(() => {
    setStickers(generateStickers());
  }, []);

  // Flick animation effect
  useEffect(() => {
    if (stickers.length === 0) return;

    const startFlickAnimation = () => {
      flickIntervalRef.current = setInterval(() => {
        setStickers(prevStickers => 
          prevStickers.map(sticker => ({
            ...sticker,
            flickRotation: Math.random() * (MEMO_CONFIG.STICKERS.ANIMATION.rotationFlickRange.max - MEMO_CONFIG.STICKERS.ANIMATION.rotationFlickRange.min) + MEMO_CONFIG.STICKERS.ANIMATION.rotationFlickRange.min
          }))
        );
      }, MEMO_CONFIG.STICKERS.ANIMATION.flickInterval);
    };

    startFlickAnimation();

    return () => {
      if (flickIntervalRef.current) {
        clearInterval(flickIntervalRef.current);
      }
    };
  }, [stickers.length]);

  const handleSend = () => {
    if (message.trim()) {
      alert("Tin nhắn đã được gửi! 💌");
      setMessage(""); // Clear after sending
    } else {
      alert("Hãy viết gì đó trước khi gửi nhé! 💕");
    }
  };

  return (
    <div id="memo-main" style={{ 
      padding: '20px', 
      textAlign: 'left', 
      color: '#666',
      minHeight: '300px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'left',
      justifyContent: 'left',
      position: 'relative',
      width: '100%',
      height: '100%'
    }}>
      <h1 style={{ 
        position: 'absolute',
        ...MEMO_CONFIG.H1.position,
        ...MEMO_CONFIG.H1.style
      }}>💌 Gửi em, Người con gái anh yêu!</h1>
      
      {/* Fixed position div with background image */}
      <div style={{
        position: 'absolute',
        ...MEMO_CONFIG.BACKGROUND_DIV.position,
        ...MEMO_CONFIG.BACKGROUND_DIV.style
      }}>
      </div>

      {/* Absolute positioned P tags */}
      <p style={{
        position: 'absolute',
        ...MEMO_CONFIG.P_TAGS.P1.position,
        ...MEMO_CONFIG.P_TAGS.P1.style
      }}>
        {MEMO_CONFIG.P_TAGS.P1.content}
      </p>
      
      <p style={{
        position: 'absolute',
        ...MEMO_CONFIG.P_TAGS.P2.position,
        ...MEMO_CONFIG.P_TAGS.P2.style
      }}>
        {MEMO_CONFIG.P_TAGS.P2.content}
      </p>
      
      <p style={{
        position: 'absolute',
        ...MEMO_CONFIG.P_TAGS.P3.position,
        ...MEMO_CONFIG.P_TAGS.P3.style
      }}>
        {MEMO_CONFIG.P_TAGS.P3.content}
      </p>

      <p style={{
        position: 'absolute',
        ...MEMO_CONFIG.P_TAGS.P4.position,
        ...MEMO_CONFIG.P_TAGS.P4.style
      }}>
        {MEMO_CONFIG.P_TAGS.P4.content}
      </p>

      {/* Random Stickers */}
      {stickers.map((sticker) => (
        <div
          key={sticker.id}
          style={{
            position: 'absolute',
            left: `${sticker.position.x}px`,
            top: `${sticker.position.y}px`,
            width: `${sticker.size}px`,
            height: `${sticker.size}px`,
            transform: `rotate(${sticker.baseRotation + sticker.flickRotation}deg)`,
            transition: 'transform 0.1s ease-in-out',
            zIndex: 20,
            pointerEvents: 'none'
          }}
        >
          <img
            src={sticker.src}
            alt="Sticker"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
            }}
            onError={(e) => {
              // Hide sticker if image fails to load
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>
      ))}
    </div>
  );
}
