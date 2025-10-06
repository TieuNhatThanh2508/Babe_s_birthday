"use client";

import React, { useEffect, useState } from 'react';

interface NotificationPopupProps {
  isVisible: boolean;
  onClose: () => void;
  message: string;
  duration?: number;
}

export default function NotificationPopup({ 
  isVisible, 
  onClose, 
  message, 
  duration = 5000 
}: NotificationPopupProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShouldShow(true);
      setIsAnimating(true);
      
      // Tự động ẩn sau duration (chỉ khi duration > 0)
      if (duration > 0) {
        const timer = setTimeout(() => {
          handleClose();
        }, duration);

        return () => clearTimeout(timer);
      }
    }
  }, [isVisible, duration]);

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      setShouldShow(false);
      onClose();
    }, 300); // Đợi animation kết thúc
  };

  if (!shouldShow) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
        opacity: isAnimating ? 1 : 0,
        transition: 'opacity 0.3s ease-in-out'
      }}
      onClick={handleClose}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '20px',
          padding: '40px 60px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
          textAlign: 'center',
          maxWidth: '500px',
          margin: '20px',
          transform: isAnimating ? 'scale(1) translateY(0)' : 'scale(0.8) translateY(-20px)',
          transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
          border: '3px solid #4299e1',
          position: 'relative',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background gradient effect */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            opacity: 0.1,
            zIndex: -1
          }}
        />
        
        {/* Sparkle animation */}
        <div
          style={{
            position: 'absolute',
            top: '10px',
            right: '10px',
            width: '20px',
            height: '20px',
            background: 'radial-gradient(circle, #ffd700 0%, transparent 70%)',
            borderRadius: '50%',
            animation: 'sparkle 2s ease-in-out infinite'
          }}
        />
        
        <div
          style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            width: '15px',
            height: '15px',
            background: 'radial-gradient(circle, #ff6b6b 0%, transparent 70%)',
            borderRadius: '50%',
            animation: 'sparkle 2s ease-in-out infinite 0.5s'
          }}
        />
        
        <div
          style={{
            position: 'absolute',
            bottom: '15px',
            right: '30px',
            width: '12px',
            height: '12px',
            background: 'radial-gradient(circle, #4ecdc4 0%, transparent 70%)',
            borderRadius: '50%',
            animation: 'sparkle 2s ease-in-out infinite 1s'
          }}
        />

        <h2
          style={{
            fontSize: '28px',
            fontWeight: '700',
            color: '#2d3748',
            margin: '0 0 20px 0',
            textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
            fontFamily: 'system-ui, -apple-system, sans-serif'
          }}
        >
          🎉 Phát hiện!
        </h2>
        
        <p
          style={{
            fontSize: '18px',
            color: '#4a5568',
            margin: '0 0 30px 0',
            lineHeight: '1.6',
            fontFamily: 'system-ui, -apple-system, sans-serif'
          }}
        >
          {message}
        </p>
        
        <button
          onClick={handleClose}
          style={{
            backgroundColor: '#4299e1',
            color: 'white',
            border: 'none',
            borderRadius: '12px',
            padding: '12px 24px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 4px 12px rgba(66, 153, 225, 0.3)',
            fontFamily: 'system-ui, -apple-system, sans-serif'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#3182ce';
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(66, 153, 225, 0.4)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#4299e1';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(66, 153, 225, 0.3)';
          }}
        >
          Tuyệt vời!
        </button>
      </div>

      <style jsx>{`
        @keyframes sparkle {
          0%, 100% {
            opacity: 0;
            transform: scale(0.5);
          }
          50% {
            opacity: 1;
            transform: scale(1);
          }
        }
      `}</style>
    </div>
  );
}
