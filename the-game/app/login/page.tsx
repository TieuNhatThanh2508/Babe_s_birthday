"use client";

import { useRouter } from "next/navigation";
import LoginPage from "@/components/login/LoginPage";
import { GameProvider } from "@/context/GameProvider";
import ErrorBoundary from "@/components/ErrorBoundary";
import "@/styles/globals.css";
import "@/styles/login.css";

export default function Login() {
  const router = useRouter();

  const handleLogin = () => {
    router.push('/desktop');
  };

  return (
    <ErrorBoundary>
      <GameProvider>
        <LoginPage onLogin={handleLogin} />
      </GameProvider>
    </ErrorBoundary>
  );
}
