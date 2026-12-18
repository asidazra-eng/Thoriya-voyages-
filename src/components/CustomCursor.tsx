import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/** Custom luxury gold ring cursor (active strictly on desktop fine-pointer devices) */
export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);
  const [isPressed, setIsPressed] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 260, damping: 28, mass: 0.4 });
  const ringY = useSpring(mouseY, { stiffness: 260, damping: 28, mass: 0.4 });

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!canHover || reduced) return;
    setEnabled(true);

    let lastVisible = false;
    let lastLabel: string | null = null;

    const handleMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!lastVisible) {
        lastVisible = true;
        setVisible(true);
      }

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest<HTMLElement>('[data-cursor], a, button');
      const nextLabel = interactive ? (interactive.getAttribute('data-cursor') ?? '') : null;
      if (nextLabel !== lastLabel) {
        lastLabel = nextLabel;
        setHoverLabel(nextLabel);
      }
    };

    const handleLeave = () => {
      lastVisible = false;
      setVisible(false);
    };
    const handleDown = () => setIsPressed(true);
    const handleUp = () => setIsPressed(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  const isHovering = hoverLabel !== null;
  const hasText = Boolean(hoverLabel && hoverLabel.length > 0);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] hidden lg:block">
      {/* Crisp inner tracking dot */}
      <motion.span
        style={{
          x: mouseX,
          y: mouseY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible && !hasText ? 1 : 0,
          scale: isPressed ? 0.6 : 1,
        }}
        transition={{ duration: 0.15 }}
        className="absolute top-0 left-0 w-1.5 h-1.5 rounded-full bg-[#E7CFA0] shadow-[0_0_8px_rgba(212,176,98,0.9)]"
      />

      {/* Fluid spring outer ring morphing with contextual label */}
      <motion.div
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          opacity: visible ? 1 : 0,
          width: hasText ? 76 : isHovering ? 46 : 28,
          height: hasText ? 76 : isHovering ? 46 : 28,
          scale: isPressed ? 0.88 : 1,
          backgroundColor: hasText
            ? 'rgba(59, 5, 8, 0.88)'
            : isHovering
            ? 'rgba(212, 176, 98, 0.14)'
            : 'rgba(212, 176, 98, 0)',
          borderColor: isHovering ? 'rgba(231, 207, 160, 0.9)' : 'rgba(212, 176, 98, 0.55)',
        }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="absolute top-0 left-0 rounded-full border backdrop-blur-[2px] flex items-center justify-center"
      >
        {hasText && (
          <span className="text-[11px] font-bold text-[#E7CFA0] whitespace-nowrap">
            {hoverLabel}
          </span>
        )}
      </motion.div>
    </div>
  );
}
