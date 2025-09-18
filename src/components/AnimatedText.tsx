import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface AnimatedTextProps {
  text: string;
  className?: string;
  animation?: 'gradient' | 'glitch' | 'blur' | 'shiny' | 'reveal' | 'typewriter';
  delay?: number;
}

export const AnimatedText: React.FC<AnimatedTextProps> = ({
  text,
  className = '',
  animation = 'gradient',
  delay = 0
}) => {
  const [displayText, setDisplayText] = useState('');
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  useEffect(() => {
    if (animation === 'typewriter' && isVisible) {
      let i = 0;
      const timer = setInterval(() => {
        if (i < text.length) {
          setDisplayText(text.slice(0, i + 1));
          i++;
        } else {
          clearInterval(timer);
        }
      }, 100);
      return () => clearInterval(timer);
    } else {
      setDisplayText(text);
    }
  }, [text, animation, isVisible]);

  const getAnimationClass = () => {
    switch (animation) {
      case 'gradient':
        return 'gradient-text';
      case 'glitch':
        return 'glitch-text';
      case 'blur':
        return 'blur-text';
      case 'shiny':
        return 'shiny-text';
      case 'reveal':
        return 'text-reveal';
      default:
        return '';
    }
  };

  if (animation === 'typewriter') {
    return (
      <motion.span
        className={`${className} ${getAnimationClass()}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: isVisible ? 1 : 0 }}
        transition={{ duration: 0.3 }}
      >
        {displayText}
        <motion.span
          className="inline-block w-0.5 h-6 bg-current ml-1"
          animate={{ opacity: [1, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
        />
      </motion.span>
    );
  }

  return (
    <motion.span
      className={`${className} ${getAnimationClass()}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: isVisible ? 1 : 0, y: isVisible ? 0 : 20 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      data-text={animation === 'glitch' ? text : undefined}
    >
      {displayText}
    </motion.span>
  );
};

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}

export const SplitText: React.FC<SplitTextProps> = ({
  text,
  className = '',
  delay = 0,
  stagger = 0.05
}) => {
  const words = text.split(' ');

  return (
    <motion.div className={className}>
      {words.map((word, wordIndex) => (
        <motion.span
          key={wordIndex}
          className="inline-block mr-2"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            delay: delay + wordIndex * stagger,
            ease: 'easeOut'
          }}
        >
          {word.split('').map((char, charIndex) => (
            <motion.span
              key={charIndex}
              className="inline-block"
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: delay + wordIndex * stagger + charIndex * 0.02,
                ease: 'easeOut'
              }}
              whileHover={{
                scale: 1.2,
                color: '#0ea5e9',
                transition: { duration: 0.2 }
              }}
            >
              {char}
            </motion.span>
          ))}
        </motion.span>
      ))}
    </motion.div>
  );
};

interface CountUpProps {
  end: number;
  duration?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
}

export const CountUp: React.FC<CountUpProps> = ({
  end,
  duration = 2,
  className = '',
  prefix = '',
  suffix = ''
}) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime: number;
    let animationFrame: number;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      
      setCount(Math.floor(progress * end));
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);
    
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration]);

  return (
    <motion.span
      className={className}
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {prefix}{count.toLocaleString()}{suffix}
    </motion.span>
  );
};

interface ShuffleTextProps {
  text: string;
  className?: string;
  interval?: number;
}

export const ShuffleText: React.FC<ShuffleTextProps> = ({
  text,
  className = '',
  interval = 50
}) => {
  const [displayText, setDisplayText] = useState(text);
  const [isShuffling, setIsShuffling] = useState(false);
  
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  
  const shuffle = () => {
    if (isShuffling) return;
    
    setIsShuffling(true);
    let iterations = 0;
    const maxIterations = text.length;
    
    const timer = setInterval(() => {
      setDisplayText(prev => 
        prev.split('').map((char, index) => {
          if (index < iterations) {
            return text[index];
          }
          return chars[Math.floor(Math.random() * chars.length)];
        }).join('')
      );
      
      iterations += 1/3;
      
      if (iterations >= maxIterations) {
        clearInterval(timer);
        setDisplayText(text);
        setIsShuffling(false);
      }
    }, interval);
  };
  
  return (
    <motion.span
      className={`${className} cursor-pointer font-mono`}
      onClick={shuffle}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {displayText}
    </motion.span>
  );
};

export default AnimatedText;