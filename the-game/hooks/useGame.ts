"use client";
import { useContext } from "react";
import { GameContext, GameCtx } from "@/context/GameProvider";

export function useGame(): GameCtx {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within <GameProvider>");
  return ctx;
}
