"use client";

import { useState, useEffect, useRef } from "react";
import Stack from '../../Stack';
import { GALLERY_CONFIG } from '../../../config';

// Sticker type definition
interface Sticker {
  id: string;
  src: string;
  position: { x: number; y: number };
  size: number;
  baseRotation: number;
  flickRotation: number;
}

interface GalleryWindowProps {
  win: { id: string; title: string; app: string };
  onBeforeClose?: React.MutableRefObject<(() => void) | undefined>;
}

export default function GalleryWindow({ win, onBeforeClose }: GalleryWindowProps) {
  const images = [
    { id: 1, img: "/images/Gallery/1.jpg" },
    { id: 2, img: "/images/Gallery/2.jpg" },
    { id: 3, img: "/images/Gallery/3.jpg" },
    { id: 4, img: "/images/Gallery/4.jpg" },
    { id: 5, img: "/images/Gallery/5.jpg" },
    { id: 6, img: "/images/Gallery/6.jpg" },
    { id: 7, img: "/images/Gallery/7.jpg" }
  ];

  // Stickers state
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const flickIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Utility functions for stickers
  const getRandomStickerImages = (): string[] => {
    const { IMAGES, COUNT_RANGE } = GALLERY_CONFIG.STICKERS;
    const count = Math.floor(Math.random() * (COUNT_RANGE.max - COUNT_RANGE.min + 1)) + COUNT_RANGE.min;
    
    // Randomly select unique images
    const shuffled = [...IMAGES].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  };

  const getRandomPosition = (existingStickers: Sticker[]): { x: number; y: number } => {
    const { POSITION_CONSTRAINTS } = GALLERY_CONFIG.STICKERS;
    const { MIN_STICKER_DISTANCE, LEFT_SIDE_AREA } = POSITION_CONSTRAINTS;
    
    // Use exact pixel values from config
    const leftSideWidth = LEFT_SIDE_AREA.right - LEFT_SIDE_AREA.left; // 306.5px
    const leftSideHeight = LEFT_SIDE_AREA.bottom - LEFT_SIDE_AREA.top; // 407px
    
    // If no existing stickers, place first one randomly
    if (existingStickers.length === 0) {
      return {
        x: Math.random() * leftSideWidth,
        y: Math.random() * leftSideHeight
      };
    }
    
    // Try to place sticker randomly in left side area
    let attempts = 0;
    const maxAttempts = 100;
    
    while (attempts < maxAttempts) {
      const position = {
        x: Math.random() * leftSideWidth,
        y: Math.random() * leftSideHeight
      };
      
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
      
      attempts++;
    }
    
    // Fallback: return a position even if not optimal
    return {
      x: Math.random() * leftSideWidth,
      y: Math.random() * leftSideHeight
    };
  };

  const generateStickers = (): Sticker[] => {
    const images = getRandomStickerImages();
    const { SIZE_RANGE, ROTATION_RANGE } = GALLERY_CONFIG.STICKERS;
    const stickers: Sticker[] = [];
    
    images.forEach((src, index) => {
      const sticker: Sticker = {
        id: `gallery-sticker-${Date.now()}-${index}`,
        src,
        position: getRandomPosition(stickers),
        size: Math.random() * (SIZE_RANGE.max - SIZE_RANGE.min) + SIZE_RANGE.min,
        baseRotation: Math.random() * (ROTATION_RANGE.max - ROTATION_RANGE.min) + ROTATION_RANGE.min,
        flickRotation: 0
      };
      stickers.push(sticker);
    });
    
    return stickers;
  };

  // Generate stickers on component mount (only once, not on every render)
  useEffect(() => {
    setStickers(generateStickers());
  }, []); // Empty dependency array to run only once

  // Flick animation effect
  useEffect(() => {
    if (stickers.length === 0) return;

    const startFlickAnimation = () => {
      flickIntervalRef.current = setInterval(() => {
        setStickers(prevStickers => 
          prevStickers.map(sticker => ({
            ...sticker,
            flickRotation: Math.random() * (GALLERY_CONFIG.STICKERS.ANIMATION.rotationFlickRange.max - GALLERY_CONFIG.STICKERS.ANIMATION.rotationFlickRange.min) + GALLERY_CONFIG.STICKERS.ANIMATION.rotationFlickRange.min
          }))
        );
      }, GALLERY_CONFIG.STICKERS.ANIMATION.flickInterval);
    };

    startFlickAnimation();

    return () => {
      if (flickIntervalRef.current) {
        clearInterval(flickIntervalRef.current);
      }
    };
  }, [stickers.length]);

  return (
    <div style={GALLERY_CONFIG.LAYOUT.container}>
      {/* Background Container với 2 div con */}
      <div style={GALLERY_CONFIG.BACKGROUND_CONTAINER}>
        {/* Left Side (50%) */}
        <div style={GALLERY_CONFIG.LEFT_SIDE}>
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
        
        {/* Right Side (50%) - Stack area */}
        <div style={GALLERY_CONFIG.RIGHT_SIDE}>
          <div style={GALLERY_CONFIG.STACK.CONTAINER_STYLE}>
            <Stack
              randomRotation={GALLERY_CONFIG.STACK.ROTATION.randomRotation}
              sensitivity={GALLERY_CONFIG.STACK.DRAG.sensitivity}
              sendToBackOnClick={GALLERY_CONFIG.STACK.DRAG.sendToBackOnClick}
              cardDimensions={GALLERY_CONFIG.STACK.CARD_DIMENSIONS}
              cardsData={images}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
