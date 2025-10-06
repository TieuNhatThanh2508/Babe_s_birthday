"use client";

import { useRouter } from "next/navigation";
import { useGame } from "@/hooks/useGame";

interface LogoutWindowProps {
  win: { id: string; title: string; app: string };
  onBeforeClose?: React.MutableRefObject<(() => void) | undefined>;
}

export default function LogoutWindow({ win, onBeforeClose }: LogoutWindowProps) {
  const router = useRouter();
  const { closeWindow } = useGame();

  const handleLogout = () => {
    closeWindow(win.id);
    router.push('/login');
  };

  const handleCancel = () => {
    closeWindow(win.id);
  };

  return (
    <div style={{ 
      padding: '20px', 
      textAlign: 'center', 
      color: '#333',
      minHeight: '200px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #ff6b6b, #ee5a52)',
      borderRadius: '8px',
      margin: '10px'
    }}>
      <h3 style={{ marginBottom: '15px', fontSize: '20px', color: 'white', fontWeight: '600' }}>Ơ, phải đi sao?</h3>
      <p style={{ marginBottom: '25px', opacity: 0.95, color: 'white', fontSize: '16px' }}>
        Lại muốn đi câu cá à ?
      </p>
      <div style={{ 
        display: 'flex', 
        gap: '15px',
        justifyContent: 'center'
      }}>
        <button
          onClick={handleCancel}
          style={{
            padding: '12px 24px',
            backgroundColor: 'rgba(255,255,255,0.15)',
            color: 'white',
            border: '2px solid rgba(255,255,255,0.4)',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '500',
            transition: 'all 0.3s ease',
            backdropFilter: 'blur(10px)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.25)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.6)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.15)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          Hủy
        </button>
        <button
          onClick={handleLogout}
          style={{
            padding: '12px 24px',
            backgroundColor: 'white',
            color: '#ff6b6b',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: '600',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f8f9fa';
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'white';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)';
          }}
        >
          Đăng xuất
        </button>
      </div>
    </div>
  );
}
