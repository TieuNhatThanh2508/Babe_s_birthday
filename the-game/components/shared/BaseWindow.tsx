"use client";

import { useRef, useState } from "react";
import { useGame } from "@/hooks/useGame";
import { DESKTOP_CONFIG } from "@/config/desktopConfig";

interface BaseWindowProps {
  win: { id: string; title: string; app: string };
  children: React.ReactNode;
  customStyles?: {
    width?: number;
    height?: number;
    background?: string;
    borderColor?: string;
    borderRadius?: number;
    shadow?: string;
  };
}

export default function BaseWindow({ win, children, customStyles }: BaseWindowProps) {
  const { closeWindow } = useGame();
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; y: number }>(DESKTOP_CONFIG.WINDOW.INITIAL_POSITION);

  const handleTitleMouseDown = (e: React.MouseEvent) => {
    const startX = e.clientX;
    const startY = e.clientY;
    const init = { ...pos };
    
    const onMove = (ev: MouseEvent) => {
      setPos({ 
        x: init.x + ev.clientX - startX, 
        y: init.y + ev.clientY - startY 
      });
    };
    
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const getWindowStyles = () => ({
    position: 'absolute' as const,
    left: pos.x,
    top: pos.y,
    width: customStyles?.width || DESKTOP_CONFIG.WINDOW.WIDTH,
    height: customStyles?.height || DESKTOP_CONFIG.WINDOW.HEIGHT,
    background: customStyles?.background || DESKTOP_CONFIG.WINDOW_BODY.BACKGROUND,
    border: `1px solid ${customStyles?.borderColor || DESKTOP_CONFIG.WINDOW.BORDER_COLOR}`,
    borderRadius: customStyles?.borderRadius || DESKTOP_CONFIG.WINDOW.BORDER_RADIUS,
    boxShadow: customStyles?.shadow || DESKTOP_CONFIG.WINDOW.SHADOW,
    zIndex: DESKTOP_CONFIG.WINDOW.Z_INDEX,
  });

  const getTitleStyles = () => ({
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: DESKTOP_CONFIG.WINDOW_TITLE.PADDING,
    background: DESKTOP_CONFIG.WINDOW_TITLE.BACKGROUND,
    color: DESKTOP_CONFIG.WINDOW_TITLE.COLOR,
    borderTopLeftRadius: DESKTOP_CONFIG.WINDOW_TITLE.BORDER_RADIUS.split(' ')[0],
    borderTopRightRadius: DESKTOP_CONFIG.WINDOW_TITLE.BORDER_RADIUS.split(' ')[1],
    fontSize: DESKTOP_CONFIG.WINDOW_TITLE.FONT_SIZE,
    fontWeight: DESKTOP_CONFIG.WINDOW_TITLE.FONT_WEIGHT,
    cursor: 'move',
    userSelect: 'none' as const,
  });

  const getBodyStyles = () => ({
    padding: DESKTOP_CONFIG.WINDOW_BODY.PADDING,
  });

  return (
    <div ref={ref} className="window" style={getWindowStyles()}>
      <div className="window-title" onMouseDown={handleTitleMouseDown} style={getTitleStyles()}>
        <span>{win.title}</span>
        <button onClick={() => closeWindow(win.id)}>×</button>
      </div>
      <div className="window-body" style={getBodyStyles()}>
        {children}
      </div>
    </div>
  );
}
