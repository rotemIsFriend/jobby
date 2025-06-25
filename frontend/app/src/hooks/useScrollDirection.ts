import { useState, useEffect } from 'react';

interface UseScrollDirectionOptions {
  threshold?: number;
  debounce?: number;
}

export const useScrollDirection = ({ 
  threshold = 10, 
  debounce = 10 
}: UseScrollDirectionOptions = {}) => {
  const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('up');
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const updateScrollDirection = () => {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop;
      
      // If we're at the top, always show
      if (scrollY < threshold) {
        setIsVisible(true);
        setScrollDirection('up');
        setLastScrollY(scrollY);
        return;
      }

      // Calculate direction
      const direction = scrollY > lastScrollY ? 'down' : 'up';
      
      // Only update if direction changed or we've scrolled enough
      if (direction !== scrollDirection && Math.abs(scrollY - lastScrollY) > threshold) {
        setScrollDirection(direction);
        setIsVisible(direction === 'up');
      }
      
      setLastScrollY(scrollY);
    };

    const handleScroll = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(updateScrollDirection, debounce);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(timeoutId);
    };
  }, [scrollDirection, lastScrollY, threshold, debounce]);

  return { scrollDirection, isVisible };
};