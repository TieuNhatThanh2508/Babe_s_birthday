import { motion, useMotionValue, useTransform } from 'framer-motion';
import { useState } from 'react';
import { GALLERY_CONFIG } from '../config';
import { useSound } from '../hooks/useSound';
import './Stack.css';

function CardRotate({ children, onSendToBack, sensitivity, isTopCard }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useTransform(y, [-100, 100], [60, -60]);
  const rotateY = useTransform(x, [-100, 100], [-60, 60]);
  const [isDragging, setIsDragging] = useState(false);

  function handleDragStart() {
    setIsDragging(true);
  }

  function handleDragEnd(_, info) {
    setIsDragging(false);
    if (Math.abs(info.offset.x) > sensitivity || Math.abs(info.offset.y) > sensitivity) {
      onSendToBack();
    } else {
      x.set(0);
      y.set(0);
    }
  }

  return (
    <motion.div
      className="card-rotate"
      style={{ 
        x, 
        y, 
        rotateX, 
        rotateY,
        zIndex: isDragging ? 1000 : 'auto' // Khi đang kéo thì z-index cao nhất
      }}
      drag={isTopCard} // Chỉ card trên cùng mới có thể kéo
      dragConstraints={{ top: 0, right: 0, bottom: 0, left: 0 }}
      dragElastic={0.6}
      whileTap={{ cursor: isTopCard ? 'grabbing' : 'default' }}
      onDragStart={isTopCard ? handleDragStart : undefined}
      onDragEnd={isTopCard ? handleDragEnd : undefined}
    >
      {children}
    </motion.div>
  );
}

export default function Stack({
  randomRotation = false,
  sensitivity = 200,
  cardDimensions = { width: 208, height: 208 },
  cardsData = [],
  animationConfig = { stiffness: 260, damping: 20 },
  sendToBackOnClick = false
}) {
  const { playFlip } = useSound();
  const [cards, setCards] = useState(
    cardsData.length
      ? cardsData
      : [
          { id: 1, img: 'https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?q=80&w=500&auto=format' },
          { id: 2, img: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?q=80&w=500&auto=format' },
          { id: 3, img: 'https://images.unsplash.com/photo-1452626212852-811d58933cae?q=80&w=500&auto=format' },
          { id: 4, img: 'https://images.unsplash.com/photo-1572120360610-d971b9d7767c?q=80&w=500&auto=format' }
        ]
  );
  
  // Generate random rotation once and keep it stable
  const [randomRotations] = useState(() => 
    (cardsData.length ? cardsData : [
      { id: 1, img: 'https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?q=80&w=500&auto=format' },
      { id: 2, img: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?q=80&w=500&auto=format' },
      { id: 3, img: 'https://images.unsplash.com/photo-1452626212852-811d58933cae?q=80&w=500&auto=format' },
      { id: 4, img: 'https://images.unsplash.com/photo-1572120360610-d971b9d7767c?q=80&w=500&auto=format' }
    ]).map(() => GALLERY_CONFIG.STACK.getRandomRotation())
  );

  const sendToBack = id => {
    // Play flip sound when flipping a card
    playFlip();
    
    setCards(prev => {
      const newCards = [...prev];
      const index = newCards.findIndex(card => card.id === id);
      const [card] = newCards.splice(index, 1);
      newCards.unshift(card);
      return newCards;
    });
  };

  return (
    <div
      className="stack-container"
      style={{
        width: cardDimensions.width,
        height: cardDimensions.height,
        perspective: 600
      }}
    >
      {cards.map((card, index) => {
        const randomRotate = randomRotations[index] || 0;
        const isTopCard = index === cards.length - 1; // Card trên cùng

        return (
          <CardRotate 
            key={card.id} 
            onSendToBack={() => sendToBack(card.id)} 
            sensitivity={sensitivity}
            isTopCard={isTopCard}
          >
            <motion.div
              className="card"
              onClick={() => sendToBackOnClick && sendToBack(card.id)}
              drag={false} // Không drag ở đây, chỉ ở CardRotate
              animate={{
                rotateZ: GALLERY_CONFIG.STACK.getCardRotation(index, cards.length, randomRotate),
                scale: 1, // Luôn giữ scale = 1
                transformOrigin: GALLERY_CONFIG.STACK.TRANSFORM_ORIGIN,
                zIndex: isTopCard ? 10 : index + 1 // Card trên cùng có z-index cao nhất
              }}
              whileDrag={{
                scale: 1.05, // Phóng to nhẹ khi đang kéo
                zIndex: 1000, // Z-index cao nhất khi đang kéo
                boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)' // Thêm shadow khi kéo
              }}
              initial={false}
              transition={{
                type: GALLERY_CONFIG.STACK.ANIMATION.type,
                stiffness: animationConfig.stiffness,
                damping: animationConfig.damping
              }}
              style={{
                width: cardDimensions.width,
                height: cardDimensions.height,
                position: 'absolute',
                top: 0,
                left: 0
              }}
            >
              <img src={card.img} alt={`card-${card.id}`} className="card-image" />
            </motion.div>
          </CardRotate>
        );
      })}
    </div>
  );
}
