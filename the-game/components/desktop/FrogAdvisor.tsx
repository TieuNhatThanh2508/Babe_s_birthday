"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { useGame } from "@/hooks/useGame";
import { useGameContext } from "@/context/GameProvider";
import { useClickSound, useGameSounds } from "@/hooks/useSound";

interface FrogAdvisorProps {
  className?: string;
}

// Constants
const IDLE_DELAY = 30000; // 30 seconds
const AUTO_HIDE_DELAY = 3000; // 3 seconds
const FADE_OUT_DELAY = 300; // 300ms
const TRANSITION_DELAY = 100; // 100ms

const IDLE_MESSAGES = [
  "Hẹ Hẹ Hẹ",
  "Chưa chơi xong à?",
  "Muốn giúp thì kêu nhá"
];

export default function FrogAdvisor({ className = "" }: FrogAdvisorProps) {
  const { windows, windowStates } = useGame();
  const { customIconPaths, frogMessage, showFrogMessage, getNextSuggestedAction } = useGameContext();
  const { handleClick } = useClickSound();
  const { playFrogSound } = useGameSounds();
  
  // State
  const [currentHint, setCurrentHint] = useState<string>("");
  const [showHint, setShowHint] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isShowingIdleMessage, setIsShowingIdleMessage] = useState(false);
  
  // Refs for timers and state tracking
  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const autoHideTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const fadeOutTimerRef = useRef<NodeJS.Timeout | null>(null);
  const transitionTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // State refs to avoid stale closures
  const isShowingIdleMessageRef = useRef(false);
  const showFrogMessageRef = useRef(false);

  // Update refs when state changes
  useEffect(() => {
    isShowingIdleMessageRef.current = isShowingIdleMessage;
  }, [isShowingIdleMessage]);

  useEffect(() => {
    showFrogMessageRef.current = showFrogMessage;
  }, [showFrogMessage]);

  // Update hint when frog message changes
  useEffect(() => {
    if (showFrogMessage && frogMessage) {
      setCurrentHint(frogMessage);
    }
  }, [showFrogMessage, frogMessage]);

  // Clear all timers helper
  const clearAllTimers = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    if (autoHideTimerRef.current) {
      clearTimeout(autoHideTimerRef.current);
      autoHideTimerRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    if (fadeOutTimerRef.current) {
      clearTimeout(fadeOutTimerRef.current);
      fadeOutTimerRef.current = null;
    }
    if (transitionTimerRef.current) {
      clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  }, []);

  // Hide message helper
  const hideMessage = useCallback(() => {
    console.log("Hiding message after fade out animation");
    setIsShowingIdleMessage(false);
    setShowHint(false);
    setIsFadingOut(false);
    
    // Start idle timer again if no frog message is active
    if (!showFrogMessageRef.current) {
      startIdleTimer();
    }
  }, []);

  // Start auto-hide timer
  const startAutoHide = useCallback(() => {
    clearAllTimers();
    
    console.log("Starting auto-hide timer for 3 seconds");
    
    // Countdown for debugging
    let countdown = 3;
    countdownIntervalRef.current = setInterval(() => {
      countdown--;
      console.log(`Auto-hide countdown: ${countdown} seconds remaining`);
      if (countdown <= 0) {
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
      }
    }, 1000);
    
    autoHideTimerRef.current = setTimeout(() => {
      console.log("Auto-hide timer triggered, starting fade out");
      
      // Clear countdown
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
      
      // Start fade out animation
      setIsFadingOut(true);
      
      // Hide after animation completes
      fadeOutTimerRef.current = setTimeout(() => {
        hideMessage();
      }, FADE_OUT_DELAY);
    }, AUTO_HIDE_DELAY);
    
    console.log("Auto-hide timer created with ID:", autoHideTimerRef.current);
  }, [clearAllTimers, hideMessage]);

  // Show random idle message
  const showIdleMessage = useCallback(() => {
    if (isShowingIdleMessageRef.current || showFrogMessageRef.current) return;
    
    const randomMessage = IDLE_MESSAGES[Math.floor(Math.random() * IDLE_MESSAGES.length)];
    setCurrentHint(randomMessage);
    setIsShowingIdleMessage(true);
    setShowHint(true);
    
    startAutoHide();
  }, [startAutoHide]);

  // Start idle timer
  const startIdleTimer = useCallback(() => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
    }
    
    idleTimerRef.current = setTimeout(() => {
      showIdleMessage();
    }, IDLE_DELAY);
  }, [showIdleMessage]);

  // Handle frog message state changes
  useEffect(() => {
    if (showFrogMessage) {
      // Clear idle timer when frog message appears
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    } else {
      // Restart idle timer when frog message disappears
      startIdleTimer();
    }
  }, [showFrogMessage, startIdleTimer]);

  // Start idle timer on mount
  useEffect(() => {
    startIdleTimer();
    
    return () => {
      clearAllTimers();
    };
  }, [startIdleTimer, clearAllTimers]);

  // Handle frog click
  const handleFrogClick = useCallback(() => {
    if (showFrogMessage) return; // Don't interfere with frog messages
    
    // Play frog sound when clicked
    playFrogSound();
    
    if (showHint) {
      // Hide current hint and show new one
      console.log("Hiding current hint and showing new hint");
      clearAllTimers();
      
      setIsShowingIdleMessage(false);
      setShowHint(false);
      setIsFadingOut(false);
      
      // Show new hint after transition
      transitionTimerRef.current = setTimeout(() => {
        const nextAction = getNextSuggestedAction();
        setCurrentHint(nextAction);
        setShowHint(true);
        setIsShowingIdleMessage(false);
        setIsFadingOut(false);
        startAutoHide();
      }, TRANSITION_DELAY);
    } else {
      // Show key action hint
      console.log("Showing key action hint and starting auto-hide");
      const nextAction = getNextSuggestedAction();
      setCurrentHint(nextAction);
      setShowHint(true);
      setIsShowingIdleMessage(false);
      setIsFadingOut(false);
      startAutoHide();
    }
  }, [showHint, showFrogMessage, getNextSuggestedAction, clearAllTimers, startAutoHide, playFrogSound]);

  // Mouse handlers
  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
  }, []);

  return (
    <div 
      className={`frog-advisor ${className}`}
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        zIndex: 1000,
        pointerEvents: 'auto'
      }}
    >
      {/* Hint bubble */}
      {(showHint || showFrogMessage) && (
        <div className={`frog-hint-bubble ${isShowingIdleMessage ? 'idle-message' : ''} ${isFadingOut ? 'fade-out' : ''}`}>
          <div className="frog-hint-content">
            {currentHint}
          </div>
          <div className="frog-hint-arrow"></div>
        </div>
      )}

      {/* Frog on pad */}
      <div 
        className="frog-container"
        data-draggable="true"
        onClick={handleFrogClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          position: 'relative',
          cursor: 'pointer',
          transition: 'transform 0.3s ease'
        }}
      >
        <img 
          src="/images/pad.png" 
          alt="Pad" 
          className="frog-pad"
          style={{
            width: '120px',
            height: '120px',
            objectFit: 'contain',
            filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))'
          }}
        />
        <img 
          src="/images/frog.png" 
          alt="Frog Advisor" 
          className={`frog-image ${isHovered ? 'frog-hover' : ''}`}
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: isHovered ? 'translate(-50%, -50%) scale(1.1)' : 'translate(-50%, -50%)',
            width: '80px',
            height: '80px',
            objectFit: 'contain',
            transition: 'all 0.3s ease',
            filter: isHovered ? 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3))' : 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2))'
          }}
        />
      </div>

      <style jsx>{`
        .frog-advisor {
          position: fixed;
          bottom: 20px;
          right: 20px;
          z-index: 1000;
          pointer-events: auto;
        }

        .frog-container {
          position: relative;
          cursor: pointer;
          transition: transform 0.3s ease;
        }

        .frog-container:hover {
          transform: scale(1.05);
        }

        .frog-pad {
          width: 120px;
          height: 120px;
          object-fit: contain;
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
        }

        .frog-image {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 80px;
          height: 80px;
          object-fit: contain;
          transition: all 0.3s ease;
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
        }

        .frog-hover {
          transform: translate(-50%, -50%) scale(1.1);
          filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
        }

        .frog-hint-bubble {
          position: absolute;
          bottom: 140px;
          right: 0;
          background: rgba(255, 255, 255, 0.95);
          border: 2px solid #4CAF50;
          border-radius: 15px;
          padding: 12px 16px;
          max-width: 250px;
          box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
          animation: bubbleAppear 0.3s ease-out;
        }

        .frog-hint-bubble.idle-message {
          background: rgba(255, 248, 225, 0.95);
          border: 2px solid #FF9800;
          animation: idleBubbleAppear 0.5s ease-out;
        }

        .frog-hint-content {
          font-size: 14px;
          color: #333;
          line-height: 1.4;
          text-align: center;
        }

        .frog-hint-arrow {
          position: absolute;
          bottom: -8px;
          right: 20px;
          width: 0;
          height: 0;
          border-left: 8px solid transparent;
          border-right: 8px solid transparent;
          border-top: 8px solid #4CAF50;
        }

        .frog-hint-bubble.idle-message .frog-hint-arrow {
          border-top: 8px solid #FF9800;
        }

        @keyframes bubbleAppear {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.9);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes idleBubbleAppear {
          0% {
            opacity: 0;
            transform: translateY(10px) scale(0.9) rotate(-2deg);
          }
          50% {
            opacity: 0.8;
            transform: translateY(-5px) scale(1.05) rotate(1deg);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1) rotate(0deg);
          }
        }

        .frog-hint-bubble.fade-out {
          animation: bubbleFadeOut 0.3s ease-in forwards !important;
        }

        @keyframes bubbleFadeOut {
          from {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
          to {
            opacity: 0;
            transform: translateY(10px) scale(0.9);
          }
        }

        @media (max-width: 768px) {
          .frog-advisor {
            bottom: 15px;
            right: 15px;
          }
          
          .frog-pad {
            width: 100px;
            height: 100px;
          }
          
          .frog-image {
            width: 65px;
            height: 65px;
          }
          
          .frog-hint-bubble {
            bottom: 120px;
            max-width: 200px;
            padding: 10px 12px;
          }
          
          .frog-hint-content {
            font-size: 12px;
          }
        }
      `}</style>
    </div>
  );
}