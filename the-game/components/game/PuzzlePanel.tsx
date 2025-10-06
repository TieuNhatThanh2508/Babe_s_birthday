"use client";
import { useState, useEffect, useRef } from "react";
import { useGame } from "@/hooks/useGame";
import puzzles from "@/data/puzzles.json";

interface PuzzlePanelProps {
  win?: { id: string; title: string; app: string };
  onBeforeClose?: React.MutableRefObject<(() => void) | undefined>;
}

export default function PuzzlePanel({ win, onBeforeClose }: PuzzlePanelProps) {
  const { getWindowState, updateWindowState } = useGame();
  const windowId = win?.id || 'puzzle';
  
  // Get persistent state or use defaults
  const persistentState = getWindowState(windowId);
  const [idx, setIdx] = useState(() => persistentState.idx || 0);
  const [ans, setAns] = useState(() => persistentState.ans || "");
  
  // Use ref to track current state for immediate saving
  const currentStateRef = useRef({ idx: persistentState.idx || 0, ans: persistentState.ans || "" });
  const isInitialized = useRef(false);
  
  const p = puzzles[idx];

  // Update ref whenever state changes
  useEffect(() => {
    currentStateRef.current = { idx, ans };
  }, [idx, ans]);

  // Save state whenever it changes (but avoid initial render)
  useEffect(() => {
    if (!isInitialized.current) {
      isInitialized.current = true;
      return;
    }
    
    // Save current state
    updateWindowState(windowId, { idx, ans });
  }, [idx, ans, windowId]); // Remove updateWindowState from dependencies

  // Expose save function to parent component
  useEffect(() => {
    if (onBeforeClose) {
      onBeforeClose.current = () => {
        updateWindowState(windowId, currentStateRef.current);
      };
    }
  }, [windowId, onBeforeClose]); // Remove updateWindowState from dependencies

  function submit() {
    const ok = ans.trim().toLowerCase() === p.answer.toLowerCase();
    alert(ok ? "Đúng rồi! 🎉" : "Chưa đúng rồi nè…");
    if (ok && idx < puzzles.length - 1) setIdx(idx + 1);
    setAns("");
  }

  return (
    <div>
      <p><b>Câu {idx + 1}:</b> {p.question}</p>
      {p.hint && <details><summary>Gợi ý</summary><em>{p.hint}</em></details>}
      <input value={ans} onChange={e => setAns(e.target.value)} placeholder="Nhập đáp án" />
      <button onClick={submit}>Trả lời</button>
    </div>
  );
}
