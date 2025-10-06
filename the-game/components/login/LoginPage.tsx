"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import Wave from 'react-wavify';
import Bubble from './Bubble';
import Fish from './Fish';
import QuestionForm from './QuestionForm';
import { LOGIN_CONFIG } from '@/config/loginConfig';
import { useSound } from '@/hooks/useSound';

export default function LoginPage({ onLogin }: { onLogin: () => void }) {
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [waterLevel, setWaterLevel] = useState<number>(LOGIN_CONFIG.WATER.INITIAL_LEVEL);
  const [showDesktop, setShowDesktop] = useState(false);
  const [correctAnswer, setCorrectAnswer] = useState<string | null>(null);
  const [wrongAnswer, setWrongAnswer] = useState<string | null>(null);
  const [animationPhase, setAnimationPhase] = useState<string>(LOGIN_CONFIG.PHASES.IDLE);
  const [currentStep, setCurrentStep] = useState(0);
  const [completedFishCount, setCompletedFishCount] = useState(0);
  const [bubbleGenerationKey, setBubbleGenerationKey] = useState(0);
  const [bgmInitialized, setBgmInitialized] = useState(false);
  
  // Sound system
  const { playBGM, stopBGM, setBGMVolume } = useSound();

  const handleAnimationComplete = (completedStep: number) => {
    
    const multiFishSteps: number[] = [LOGIN_CONFIG.STEPS.FISH_GATHER, LOGIN_CONFIG.STEPS.FISH_DIVE, LOGIN_CONFIG.STEPS.STRINGS_APPEAR, LOGIN_CONFIG.STEPS.STRINGS_CONNECT];
    
    if (completedStep === currentStep && multiFishSteps.includes(currentStep)) {
      setCompletedFishCount(prev => {
        const newCount = prev + 1;
        const totalFish = LOGIN_CONFIG.FISH.COUNT;
        
        if (newCount >= totalFish) {
          const nextStep = currentStep + 1;
          setCurrentStep(nextStep);
          setCompletedFishCount(0);
          
          const phaseMap: Record<number, string> = {
            [LOGIN_CONFIG.STEPS.FISH_DIVE]: LOGIN_CONFIG.PHASES.FISH_DIVE,
            [LOGIN_CONFIG.STEPS.STRINGS_APPEAR]: LOGIN_CONFIG.PHASES.STRINGS_APPEAR,
            [LOGIN_CONFIG.STEPS.STRINGS_CONNECT]: LOGIN_CONFIG.PHASES.STRINGS_CONNECT,
            [LOGIN_CONFIG.STEPS.FISH_EXIT]: LOGIN_CONFIG.PHASES.FISH_EXIT,
          };
          
          if (nextStep === LOGIN_CONFIG.STEPS.FISH_EXIT) {
            setAnimationPhase(LOGIN_CONFIG.PHASES.FISH_EXIT);
            setTimeout(() => setAnimationPhase(LOGIN_CONFIG.PHASES.FORM_EXIT), 100);
          } else if (phaseMap[nextStep]) {
            setAnimationPhase(phaseMap[nextStep]);
          }
        }
        
        return newCount;
      });
    } else if (completedStep === currentStep) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      
      const stepActions: Record<number, () => void> = {
        [LOGIN_CONFIG.STEPS.FISH_GATHER]: () => {
          setAnimationPhase(LOGIN_CONFIG.PHASES.FISH_GATHER);
          setCompletedFishCount(0);
        },
        [LOGIN_CONFIG.STEPS.FORM_EXIT]: () => setAnimationPhase(LOGIN_CONFIG.PHASES.FORM_EXIT),
        [LOGIN_CONFIG.STEPS.WATER_DRAIN]: () => {
          setAnimationPhase(LOGIN_CONFIG.PHASES.WATER_DRAIN);
          setBubbleGenerationKey(prev => prev + 1); // Trigger bubble cleanup
          animateWaterLevel();
        },
        [LOGIN_CONFIG.STEPS.LOGIN_SUCCESS]: () => {
          setAnimationPhase(LOGIN_CONFIG.PHASES.LOGIN_SUCCESS);
          setTimeout(() => {
            setBubbleGenerationKey(prev => prev + 1); // Trigger cleanup
          }, LOGIN_CONFIG.ANIMATION.CLEANUP_DELAY);
          setShowDesktop(true);
          setTimeout(onLogin, LOGIN_CONFIG.ANIMATION.LOGIN_SUCCESS_DELAY);
        },
      };
      
      stepActions[nextStep]?.();
    }
  };

  const animateWaterLevel = useCallback(() => {
    let currentLevel = LOGIN_CONFIG.WATER.INITIAL_LEVEL;
    let startTime = Date.now();
    const { duration, startLevel, endLevel } = {
      duration: LOGIN_CONFIG.ANIMATION.WATER_DRAIN_DURATION,
      startLevel: LOGIN_CONFIG.WATER.INITIAL_LEVEL,
      endLevel: LOGIN_CONFIG.WATER.FINAL_LEVEL,
    };
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOutCubic = 1 - Math.pow(1 - progress, 3);
      currentLevel = startLevel - (startLevel - endLevel) * easeOutCubic;
      
      setWaterLevel(currentLevel);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setTimeout(onLogin, LOGIN_CONFIG.ANIMATION.CLEANUP_DELAY);
      }
    };
    
    requestAnimationFrame(animate);
  }, [onLogin]);

  // Memoize wave options and gradient
  const waveOptions = useMemo(() => ({
    height: LOGIN_CONFIG.WATER.WAVE_HEIGHT,
    amplitude: LOGIN_CONFIG.WATER.WAVE_AMPLITUDE,
    speed: LOGIN_CONFIG.WATER.WAVE_SPEED,
    points: LOGIN_CONFIG.WATER.WAVE_POINTS
  }), []);

  const waveGradient = useMemo(() => (
    <defs>
      <linearGradient id="oceanGradient" gradientTransform="rotate(90)">
        <stop offset="0%" stopColor="#93c5fd" />
        <stop offset="50%" stopColor="#bfdbfe" />
        <stop offset="100%" stopColor="#e0f2fe" />
      </linearGradient>
    </defs>
  ), []);

  // Initialize BGM settings when component mounts (but don't play yet)
  useEffect(() => {
    console.log('LoginPage: Initializing BGM settings...');
    console.log('LoginPage: BGM volume from config:', LOGIN_CONFIG.BGM.FISH_BGM_VOLUME);
    
    // Set BGM volume from config
    setBGMVolume('fish_bgm', LOGIN_CONFIG.BGM.FISH_BGM_VOLUME);
    
    // Cleanup: stop BGM when component unmounts or when transitioning to desktop
    return () => {
      console.log('LoginPage: Stopping fish BGM...');
      stopBGM();
    };
  }, [setBGMVolume, stopBGM]);

  // Handle user interaction to start audio context
  const handleUserInteraction = useCallback(() => {
    if (bgmInitialized) return; // Already initialized
    
    console.log('LoginPage: User interaction detected, attempting to start BGM...');
    setBgmInitialized(true);
    
    playBGM('fish_bgm').then(() => {
      console.log('LoginPage: Fish BGM started after user interaction');
    }).catch((error) => {
      console.error('LoginPage: Failed to start fish BGM after user interaction:', error);
    });
  }, [playBGM, bgmInitialized]);

  // Add event listener for user interaction
  useEffect(() => {
    if (bgmInitialized) return; // Already initialized, no need to add listeners
    
    const handleClick = () => {
      handleUserInteraction();
      // Remove listener after first interaction
      document.removeEventListener('click', handleClick);
      document.removeEventListener('touchstart', handleClick);
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('touchstart', handleClick);

    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('touchstart', handleClick);
    };
  }, [handleUserInteraction, bgmInitialized]);

  // Stop fish BGM when transitioning to desktop
  useEffect(() => {
    if (showDesktop) {
      stopBGM();
    }
  }, [showDesktop, stopBGM]);

  // Optimize bubble generation with useMemo
  const bubbles = useMemo(() => {
    if (showDesktop) return [];
    
    return Array.from({ length: LOGIN_CONFIG.BUBBLE.COUNT }, (_, i) => ({
      id: bubbleGenerationKey * 1000 + i,
      x: Math.random() * 100,
      delay: Math.random() * LOGIN_CONFIG.BUBBLE.DELAY_RANGE
    }));
  }, [showDesktop, bubbleGenerationKey]);

  useEffect(() => {
    if (showDesktop) return;
    
    const interval = setInterval(() => {
      setBubbleGenerationKey(prev => prev + 1);
    }, LOGIN_CONFIG.BUBBLE.GENERATION_INTERVAL);
    
    return () => clearInterval(interval);
  }, [showDesktop]);

  // Optimize fish generation with useMemo
  const fishes = useMemo(() => {
    return LOGIN_CONFIG.FISH_ANSWERS.map((answer, i) => ({
      id: i,
      x: Math.random() * (LOGIN_CONFIG.FISH.POSITION_RANGE.X_MAX - LOGIN_CONFIG.FISH.POSITION_RANGE.X_MIN) + LOGIN_CONFIG.FISH.POSITION_RANGE.X_MIN,
      y: Math.random() * (LOGIN_CONFIG.FISH.POSITION_RANGE.Y_MAX - LOGIN_CONFIG.FISH.POSITION_RANGE.Y_MIN) + LOGIN_CONFIG.FISH.POSITION_RANGE.Y_MIN,
      answer
    }));
  }, []);

  const handleAnswerSubmit = useCallback((answer: string) => {
    const startTime = Date.now();
    
    if (answer === LOGIN_CONFIG.CORRECT_ANSWER) {
      setIsCorrect(true);
      setCorrectAnswer(answer);
      
      setCurrentStep(LOGIN_CONFIG.STEPS.TEXT_FADE);
      setAnimationPhase(LOGIN_CONFIG.PHASES.TEXT_FADE);
    } else {
      setIsCorrect(false);
      setWrongAnswer(answer);
      
      setTimeout(() => {
        setIsCorrect(null);
        setWrongAnswer(null);
      }, LOGIN_CONFIG.FORM.WRONG_ANSWER_RESET_DELAY);
    }
    
  }, []);

  if (showDesktop) {
    setTimeout(() => onLogin(), 100);
    
    return (
      <div className="login-page">
        <div className="ocean-background">
          <Wave 
            fill="url(#oceanGradient)"
            paused={false}
            style={{ 
              display: 'flex',
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: `${waterLevel}vh`,
              zIndex: 1
            }}
                      options={waveOptions}
          >
            {waveGradient}
          </Wave>
        </div>
        
        <div className="login-transition">
          <div className="transition-text">Chào mừng đến với Birthday Desktop! 💙</div>
        </div>
      </div>
    );
  }

  return (
    <div className="login-page">
      {!bgmInitialized && (
        <div style={{
          position: 'fixed',
          top: '20px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          padding: '10px 20px',
          borderRadius: '20px',
          fontSize: '14px',
          zIndex: 1000,
          animation: 'bgm-pulse 2s infinite'
        }}>
          𓆝 Bấm vào màn hình để câu cá :)
        </div>
      )}
      <style jsx>{`
        @keyframes bgm-pulse {
          0% { opacity: 0.7; transform: translateX(-50%) scale(1); }
          50% { opacity: 1; transform: translateX(-50%) scale(1.05); }
          100% { opacity: 0.7; transform: translateX(-50%) scale(1); }
        }
      `}</style>
      <div className="ocean-background">
        <Wave 
          fill="url(#oceanGradient)"
          paused={false}
          style={{ 
            display: 'flex',
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: `${waterLevel}vh`,
            zIndex: 1
          }}
          options={waveOptions}
        >
          {waveGradient}
        </Wave>
      </div>

      {!showDesktop && bubbles.map(bubble => (
        <Bubble key={bubble.id} x={bubble.x} delay={bubble.delay} />
      ))}

      {fishes.map(fish => (
        <Fish 
          key={fish.id} 
          x={fish.x} 
          y={fish.y} 
          answer={fish.answer}
          onAnswerSubmit={handleAnswerSubmit}
          isCorrect={isCorrect}
          animationPhase={animationPhase}
          correctAnswer={correctAnswer}
          onAnimationComplete={handleAnimationComplete}
          currentStep={currentStep}
        />
      ))}

      <QuestionForm 
        isCorrect={isCorrect} 
        onAnswerSubmit={handleAnswerSubmit}
        correctAnswer={correctAnswer}
        wrongAnswer={wrongAnswer}
        animationPhase={animationPhase}
        onAnimationComplete={handleAnimationComplete}
        currentStep={currentStep}
      />

    </div>
  );
}