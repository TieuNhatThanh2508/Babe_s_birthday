"use client";

import Desktop from "@/components/desktop/Desktop";
import { GameProvider } from "@/context/GameProvider";
import ErrorBoundary from "@/components/ErrorBoundary";
import "@/styles/globals.css";
import "@/styles/desktop.css";

export default function DesktopPage() {
  return (
    <ErrorBoundary>
      <GameProvider>
        <Desktop />
      </GameProvider>
    </ErrorBoundary>
  );
}
