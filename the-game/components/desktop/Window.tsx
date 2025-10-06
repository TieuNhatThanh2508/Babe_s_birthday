"use client";

import { useRef } from "react";
import WindowFrame from "@/components/shared/WindowFrame";
import { WINDOW_CONFIG } from "@/config/windowConfig";
import { 
  PuzzleWindow, 
  MemoWindow, 
  GalleryWindow, 
  LogoutWindow, 
  MiscellaneousWindow,
  StickersWindow
} from "@/components/modules";
import { CuttingBoardWindow } from "@/components/modules/cuttingboard";

interface WindowProps {
  win: { id: string; title: string; app: string };
}

export default function Window({ win }: WindowProps) {
  const saveStateRef = useRef<() => void>();
  
  // Render appropriate window component based on app type
  const windowComponents = {
    puzzle: PuzzleWindow,
    memo: MemoWindow,
    gallery: GalleryWindow,
    logout: LogoutWindow,
    miscellaneous: MiscellaneousWindow,
    stickers: StickersWindow,
    cuttingboard: CuttingBoardWindow,
  };

  const WindowComponent = windowComponents[win.app as keyof typeof windowComponents];
  
  if (!WindowComponent) {
    return null;
  }

  // Lấy màu title bar cho app này
  const titleBarColor = WINDOW_CONFIG.getTitleBarColor(win.app);
  const windowSize = WINDOW_CONFIG.getWindowSize(win.app);

  const handleBeforeClose = () => {
    if (saveStateRef.current) {
      saveStateRef.current();
    }
  };

  return (
    <WindowFrame 
      win={win} 
      titleBarColor={titleBarColor}
      onBeforeClose={handleBeforeClose}
      customStyles={{
        width: windowSize.width,
        height: windowSize.height,
      }}
    >
      <WindowComponent win={win} onBeforeClose={saveStateRef} />
    </WindowFrame>
  );
}