"use client";

import { useState, useEffect } from 'react';

interface BubbleProps {
  x: number;
  delay: number;
}

export default function Bubble({ x, delay }: BubbleProps) {
  const [opacity, setOpacity] = useState(0);
  const [scale, setScale] = useState(0.5);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(() => {
      setOpacity(1);
      setScale(1);
    }, delay * 1000);

    return () => clearTimeout(timer);
  }, [delay]);

  if (!mounted) return null;

  return (
    <div
      className="bubble"
      style={{
        position: 'absolute',
        left: `${x}%`,
        bottom: '0%',
        width: '20px',
        height: '20px',
        background: 'radial-gradient(circle, rgba(255,255,255,0.8), rgba(255,255,255,0.3))',
        borderRadius: '50%',
        opacity,
        transform: `scale(${scale})`,
        transition: 'all 3s ease-out',
        animation: 'bubble-float 8s ease-in-out infinite',
        animationDelay: `${delay}s`,
        zIndex: 2,
      }}
    />
  );
}