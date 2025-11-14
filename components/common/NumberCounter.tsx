
import { useEffect, useRef } from 'react';
import { animate } from 'framer-motion';

interface NumberCounterProps {
  from?: number;
  to: number;
  duration?: number;
  className?: string;
  decimals?: number;
}

export default function NumberCounter({ from, to, duration = 0.6, className, decimals = 0 }: NumberCounterProps) {
  const nodeRef = useRef<HTMLSpanElement>(null);
  const fromValue = from || 0;

  useEffect(() => {
    const node = nodeRef.current;
    if (!node) return;

    const controls = animate(fromValue, to, {
      duration,
      ease: [0.16, 0.84, 0.24, 1],
      onUpdate(value) {
        node.textContent = value.toFixed(decimals);
      },
    });

    return () => controls.stop();
  }, [fromValue, to, duration, decimals]);

  return <span ref={nodeRef} className={className} />;
}