import { useEffect, useRef } from 'react';

export function useChessSounds() {
  const captureSound = useRef<HTMLAudioElement | null>(null);
  const moveSound = useRef<HTMLAudioElement | null>(null);
  const winSound = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    captureSound.current = new Audio('/sounds/hit.mp3');
    moveSound.current = new Audio('/sounds/success.mp3');
    winSound.current = new Audio('/sounds/success.mp3');
    
    // Set volumes
    if (captureSound.current) captureSound.current.volume = 0.3;
    if (moveSound.current) moveSound.current.volume = 0.2;
    if (winSound.current) winSound.current.volume = 0.4;
  }, []);

  const playCapture = () => {
    if (captureSound.current) {
      captureSound.current.currentTime = 0;
      captureSound.current.play().catch(e => console.log('Sound play prevented:', e));
    }
  };

  const playMove = () => {
    if (moveSound.current) {
      moveSound.current.currentTime = 0;
      moveSound.current.play().catch(e => console.log('Sound play prevented:', e));
    }
  };

  const playWin = () => {
    if (winSound.current) {
      winSound.current.currentTime = 0;
      winSound.current.play().catch(e => console.log('Sound play prevented:', e));
    }
  };

  return { playCapture, playMove, playWin };
}
