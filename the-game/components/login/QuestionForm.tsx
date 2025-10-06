"use client";

import { useState, useEffect } from 'react';
import { LOGIN_CONFIG } from '@/config/loginConfig';

interface QuestionFormProps {
  isCorrect: boolean | null;
  onAnswerSubmit?: (answer: string) => void;
  correctAnswer?: string | null;
  wrongAnswer?: string | null;
  animationPhase?: string;
  onAnimationComplete?: (step: number) => void;
  currentStep?: number;
}

export default function QuestionForm({ isCorrect, onAnswerSubmit, correctAnswer, wrongAnswer, animationPhase, onAnimationComplete, currentStep }: QuestionFormProps) {
  const [droppedAnswer, setDroppedAnswer] = useState<string | null>(null);
  const [isExiting, setIsExiting] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  
  useEffect(() => {
  }, [isCorrect, correctAnswer, animationPhase, droppedAnswer]);

  useEffect(() => {
    if (animationPhase === LOGIN_CONFIG.PHASES.TEXT_FADE && currentStep === LOGIN_CONFIG.STEPS.TEXT_FADE) {
      setTimeout(() => {
        if (onAnimationComplete) {
          onAnimationComplete(LOGIN_CONFIG.STEPS.TEXT_FADE);
        }
      }, LOGIN_CONFIG.ANIMATION.TEXT_FADE_DURATION);
    }
  }, [animationPhase, currentStep, onAnimationComplete]);

  useEffect(() => {
    if (animationPhase === LOGIN_CONFIG.PHASES.FORM_EXIT) {
      setIsExiting(true);
      
      setTimeout(() => {
        if (onAnimationComplete && currentStep === LOGIN_CONFIG.STEPS.FORM_EXIT) {
          onAnimationComplete(LOGIN_CONFIG.STEPS.FORM_EXIT);
        }
      }, LOGIN_CONFIG.ANIMATION.FORM_EXIT_DURATION);
    }
  }, [animationPhase, currentStep, onAnimationComplete]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const answer = e.dataTransfer.getData('text/plain');
    setDroppedAnswer(answer);
    if (onAnswerSubmit) {
      onAnswerSubmit(answer);
    }
  };

  return (
    <div className="question-form-container">
      <div 
        className={`question-form ${isCorrect === true ? 'correct' : ''} ${isCorrect === false ? 'incorrect' : ''} ${isExiting ? 'exiting' : ''} ${isDragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        style={{
          transform: isExiting ? 'translateY(100vh)' : undefined,
          transition: isExiting ? 'transform 5s ease-in-out' : undefined
        }}
      >
        <div className="question-header">
          <h2>Câu đúng con cá!</h2>
        </div>
        
        <div className="question-content">
          <div className="question-text">
            <span className="name">Thành Tiêu </span>
            <span className="verb">là </span>
            <span className="noun">một người</span>
            <span className="blank">
              {correctAnswer && animationPhase === LOGIN_CONFIG.PHASES.TEXT_FADE ? (
                <span className="fade-in-text">{correctAnswer}</span>
              ) : (
                droppedAnswer || '_'
              )}
            </span>
          </div>
        </div>

        {isCorrect === true && (
          <div className="success-message">
            <div className="success-text">{LOGIN_CONFIG.SUCCESS_MESSAGES.MAIN_TEXT}</div>
            <div className="success-subtext">{LOGIN_CONFIG.SUCCESS_MESSAGES.SUB_TEXT}</div>
          </div>
        )}

        {isCorrect === false && wrongAnswer && (
          <div className="error-message">
            <div className="error-text">
              {LOGIN_CONFIG.FISH_WRONG_MESSAGES[wrongAnswer as keyof typeof LOGIN_CONFIG.FISH_WRONG_MESSAGES] || LOGIN_CONFIG.SUCCESS_MESSAGES.FALLBACK_WRONG}
            </div>
            <div className="error-subtext">{LOGIN_CONFIG.SUCCESS_MESSAGES.FALLBACK_SUB}</div>
          </div>
        )}
      </div>
    </div>
  );
}