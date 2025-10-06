"use client";

import Wave from 'react-wavify';

export default function WaveBackground() {
  return (
    <div className="wave-background">
      <Wave 
        fill="url(#waveGradient)"
        paused={false}
        style={{ 
          display: 'flex',
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '35vh',
          zIndex: 1
        }}
        options={{
          height: 30,
          amplitude: 20,
          speed: 0.2,
          points: 4
        }}
      >
        <defs>
        <linearGradient id="waveGradient" gradientTransform="rotate(90)">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="50%" stopColor="#bfdbfe" />
          <stop offset="100%" stopColor="#e0f2fe" />
        </linearGradient>
        </defs>
      </Wave>
    </div>
  );
}
