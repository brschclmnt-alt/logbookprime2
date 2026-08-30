import { useRef } from 'react';

/**
 * Petit hook d'appui long, car @use-gesture/react n'expose pas de
 * `useLongPress` prêt à l'emploi. Annule si le doigt bouge trop
 * (évite de déclencher pendant un scroll) ou est relâché trop tôt.
 */
export function useLongPress(callback: () => void, { threshold = 400 } = {}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startPos = useRef<{ x: number; y: number } | null>(null);

  const clear = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    startPos.current = null;
  };

  const onPointerDown = (e: React.PointerEvent) => {
    startPos.current = { x: e.clientX, y: e.clientY };
    timerRef.current = setTimeout(() => {
      callback();
      clear();
    }, threshold);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!startPos.current) return;
    const dx = Math.abs(e.clientX - startPos.current.x);
    const dy = Math.abs(e.clientY - startPos.current.y);
    if (dx > 10 || dy > 10) clear();
  };

  return () => ({
    onPointerDown,
    onPointerMove,
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear
  });
}
