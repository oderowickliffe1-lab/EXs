import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface EmojiItem {
  id: number;
  x: number; // percentage from left
  y: number; // starting y
  size: number; // font size
  duration: number; // animation duration
  delay: number; // delay before start
}

interface LaughShowerProps {
  trigger: number;
}

export default function LaughShower({ trigger }: LaughShowerProps) {
  const [emojis, setEmojis] = useState<EmojiItem[]>([]);

  useEffect(() => {
    if (trigger === 0) return;

    // Generate a burst of 😂 laughing emojis overwhelmed with tears
    const newEmojis: EmojiItem[] = Array.from({ length: 24 }).map((_, i) => {
      const x = 5 + Math.random() * 90; // spread across screen width
      const size = 20 + Math.random() * 32; // size between 20px and 52px
      const duration = 1.5 + Math.random() * 1.5; // duration between 1.5s and 3s
      const delay = Math.random() * 0.4; // staggered start delay
      return {
        id: Date.now() + i,
        x,
        y: 100, // starts from bottom or cursor zone
        size,
        duration,
        delay,
      };
    });

    setEmojis((prev) => [...prev, ...newEmojis]);

    // Clean up older emojis after 3.5s
    const timer = setTimeout(() => {
      setEmojis([]);
    }, 3500);

    return () => clearTimeout(timer);
  }, [trigger]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[160] overflow-hidden">
      <AnimatePresence>
        {emojis.map((emoji) => (
          <motion.div
            key={emoji.id}
            initial={{ y: '105vh', x: `${emoji.x}vw`, scale: 0.1, opacity: 0, rotate: 0 }}
            animate={{
              y: '-10vh',
              scale: [1, 1.2, 0.9],
              opacity: [0, 1, 1, 0],
              rotate: Math.random() > 0.5 ? 360 : -360,
            }}
            transition={{
              duration: emoji.duration,
              delay: emoji.delay,
              ease: 'easeOut',
            }}
            style={{
              position: 'absolute',
              fontSize: `${emoji.size}px`,
            }}
          >
            😂
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
