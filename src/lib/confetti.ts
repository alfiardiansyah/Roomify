import confetti from 'canvas-confetti';

export function fireCelebration(particleCount = 50, spread = 60): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  confetti({ particleCount, spread });
}

