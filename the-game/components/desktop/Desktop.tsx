"use client";

import React, { useState, useRef, useEffect } from "react";
import Icon from "./Icon";
import Window from "./Window";
import WaveBackground from "../ui/WaveBackground";
import NotificationPopup from "../ui/NotificationPopup";
import FrogAdvisor from "./FrogAdvisor";
import { useGame } from "@/hooks/useGame";
import { useGameContext } from "@/context/GameProvider";
import { useIconDetector } from "@/hooks/useIconDetector";
import { useClickSound, useSound } from "@/hooks/useSound";
import { useRouter } from "next/navigation";
import { DESKTOP_CONFIG } from "@/config/desktopConfig";
import { CUTTINGBOARD_CONFIG } from "@/config/cuttingboardConfig";

export default function Desktop() {
  const { windows, openWindow, showQRCode, qrCodeAnimation } = useGame();
  const { toggleWindow, showPasswordSuccessNotification, setShowPasswordSuccessNotification, setShowFrogMessage, setFrogMessage } = useGameContext();
  const { showNotification, hideNotification } = useIconDetector();
  const { handleClick } = useClickSound();
  const { playBGM, stopBGM, setBGMVolume } = useSound();
  const router = useRouter();
  
  // Timer for hiding frog message after notification is closed
  const [frogMessageTimer, setFrogMessageTimer] = useState<NodeJS.Timeout | null>(null);

  const handleDesktopClick = () => {
    handleClick();
  };

  const handleLogout = () => {
    router.push('/login');
  };

  const handlePasswordSuccessNotificationClose = () => {
    console.log("Password success notification closed, starting 5-second timer to hide frog message");
    setShowPasswordSuccessNotification(false);
    
    // Clear existing timer if any
    if (frogMessageTimer) {
      clearTimeout(frogMessageTimer);
    }
    
    // Sau khi tắt notification, bắt đầu đếm 5 giây để tắt frog message
    const hideTimer = setTimeout(() => {
      console.log("5 seconds passed, hiding frog message and restarting idle timer");
      setShowFrogMessage(false);
      setFrogMessage("");
      
      // Khởi động lại bộ đếm 30s bình thường
      // Điều này sẽ được handle bởi FrogAdvisor
    }, 5000);
    
    setFrogMessageTimer(hideTimer);
  };


  // Start main BGM when component mounts
  useEffect(() => {
    // Set BGM volume from config
    setBGMVolume('main_bgm', DESKTOP_CONFIG.BGM.MAIN_BGM_VOLUME);
    
    // Start main BGM
    playBGM('main_bgm');
    
    // Cleanup: stop BGM when component unmounts
    return () => {
      stopBGM();
    };
  }, [playBGM, stopBGM, setBGMVolume]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (frogMessageTimer) {
        clearTimeout(frogMessageTimer);
      }
    };
  }, [frogMessageTimer]);

  const renderIcons = () => {
    return Object.entries(DESKTOP_CONFIG.ICON_CONFIGS).map(([key, config]) => {
      const handleIconClick = () => {
        if (config.app === 'logout') {
          toggleWindow(config.app as any);
        } else if (config.hasFunction) {
          toggleWindow(config.app as any);
        } else {
          console.log(`${config.label} chưa có chức năng`);
        }
      };

      return (
        <Icon 
          key={config.key}
          label={config.label} 
          iconKey={config.key}
          onOpen={handleIconClick}
        />
      );
    });
  };

  return (
    <div className="desktop" onClick={handleDesktopClick}>
      <WaveBackground />
      {renderIcons()}
      {windows.map((w) => (
        <Window key={w.id} win={w} />
      ))}
      
      {/* Notification Popup */}
      <NotificationPopup
        isVisible={showNotification}
        onClose={hideNotification}
        message="Có gì đó vừa xuất hiện ở đâu đó..."
        duration={5000}
      />

      {/* Password Success Notification Popup */}
      <NotificationPopup
        isVisible={showPasswordSuccessNotification}
        onClose={handlePasswordSuccessNotificationClose}
        message="Chúc mừng sinh nhật nhé"
        duration={0} // Không tự động tắt, chỉ tắt khi user click
      />

      {/* Frog Advisor */}
      <FrogAdvisor />


      {/* QR Code - Full Screen Overlay */}
      {showQRCode && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            pointerEvents: 'none'
          }}
        >
          <img
            src="/images/Puzzle/qr.png"
            alt="QR Code"
            style={{
              width: `${CUTTINGBOARD_CONFIG.QR_CODE.SIZE}px`,
              height: `${CUTTINGBOARD_CONFIG.QR_CODE.SIZE}px`,
              objectFit: 'contain',
              transition: `all ${CUTTINGBOARD_CONFIG.ANIMATION.QR_CODE_APPEAR_DURATION}ms cubic-bezier(0.4, 0, 0.2, 1)`,
              filter: 'drop-shadow(0 8px 16px rgba(0, 0, 0, 0.5))',
              animation: (() => {
                switch (qrCodeAnimation) {
                  case 'shake':
                    return 'qrShake 0.5s ease-in-out infinite alternate';
                  case 'bounce':
                    return 'qrBounce 0.8s ease-in-out infinite alternate';
                  case 'pulse':
                    return 'qrPulse 1s ease-in-out infinite alternate';
                  default:
                    return 'none';
                }
              })()
            }}
          />
        </div>
      )}

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes qrShake {
          0% { transform: translateX(-5px); }
          100% { transform: translateX(5px); }
        }
        
        @keyframes qrBounce {
          0% { transform: translateY(-10px); }
          100% { transform: translateY(10px); }
        }
        
        @keyframes qrPulse {
          0% { transform: scale(0.95); }
          100% { transform: scale(1.05); }
        }
      `}</style>

    </div>
  );
}