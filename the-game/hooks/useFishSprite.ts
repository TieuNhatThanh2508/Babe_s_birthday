import { useMemo } from 'react';

export function useFishSprite(answer: string) {
  const fishSpriteMap: Record<string, string> = {
    "Yêu Em Vô Cùng": '/icons/fish/fish_1.png',
    "Đô Như Lực Sĩ": '/icons/fish/fish_2.png',
    "Đẹp Trai Vô Đối": '/icons/fish/fish_3.png',
    "Giàu Sú Sù Sụ": '/icons/fish/fish_4.png',
    "Thông Minh": '/icons/fish/fish_5.png',
    "Tồi Tệ": '/icons/fish/fish_6.png',
    "Vô Tâm": '/icons/fish/fish_7.png',
    "Mất Rạy": '/icons/fish/fish_8.png',
    "Láo Toét": '/icons/fish/fish_9.png',
  };

  const fishSprite = useMemo(() => {
    return fishSpriteMap[answer] || '/icons/fish/fish_1.png';
  }, [answer]);

  return fishSprite;
}
