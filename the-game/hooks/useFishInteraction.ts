import { useCallback } from 'react';
import { LOGIN_CONFIG } from '@/config/loginConfig';

interface UseFishInteractionProps {
  answer: string;
  onAnswerSubmit: (answer: string) => void;
  isCorrect: boolean | null;
  correctAnswer: string | null;
}

export function useFishInteraction({ answer, onAnswerSubmit, isCorrect, correctAnswer }: UseFishInteractionProps) {
  const handleClick = useCallback(() => {
    onAnswerSubmit(answer);
  }, [answer, onAnswerSubmit]);

  const isCorrectFish = useCallback(() => {
    return isCorrect === true && correctAnswer === answer;
  }, [isCorrect, correctAnswer, answer]);

  const isWrongFish = useCallback(() => {
    return isCorrect === false && correctAnswer !== answer;
  }, [isCorrect, correctAnswer, answer]);

  return {
    handleClick,
    isCorrectFish: isCorrectFish(),
    isWrongFish: isWrongFish()
  };
}
