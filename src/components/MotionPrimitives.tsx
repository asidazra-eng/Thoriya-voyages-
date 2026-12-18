import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

export const CINEMA_EASE = [0.16, 1, 0.3, 1] as const;

/** Thin luminous antique-gold reading progress bar */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 280,
    damping: 34,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[3px] z-[70] pointer-events-none bg-black/20"
    >
      <motion.div
        style={{ scaleX, transformOrigin: '100% 50%' }}
        className="h-full w-full bg-gradient-to-l from-[#FFF3CF] via-[#D4B062] to-[#946D23]"
      />
    </div>
  );
}

/** Deterministic golden dust particles — soft radial gradient (ZERO box-shadow blur cost!) */
const DESKTOP_PARTICLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  right: `${((i * 21 + 5) % 92) + 4}%`,
  size: i % 4 === 0 ? 11 : i % 2 === 0 ? 8 : 6,
  duration: `${8 + (i % 5) * 1.9}s`,
  delay: `-${(i * 1.3) % 9}s`,
}));

interface SacredAtmosphereProps {
  showRay?: boolean;
  showAstrolabe?: boolean;
  density?: 'low' | 'high';
  className?: string;
}

/**
 * High-FPS ambient golden light rays, astrolabe & embers.
 * Automatically PAUSES all CSS animations when scrolled off-screen via IntersectionObserver!
 */
export function SacredAtmosphere({
  showRay = true,
  showAstrolabe = false,
  density = 'high',
  className = '',
}: SacredAtmosphereProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    setIsCompact(window.innerWidth < 768);
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        setActive(entries[0]?.isIntersecting ?? true);
      },
      { rootMargin: '120px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const count =
    density === 'low' ? (isCompact ? 5 : 8) : isCompact ? 8 : 14;
  const list = DESKTOP_PARTICLES.slice(0, count);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden pointer-events-none ${
        active ? '' : 'anim-paused'
      } ${className}`}
    >
      {/* Sweeping diagonal volumetric light beam */}
      {showRay && (
        <div
          className="animate-ray-sweep absolute -top-1/3 left-0 w-[40vw] min-w-[180px] h-[180%]"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,241,196,0.14) 46%, rgba(212,176,98,0.24) 52%, transparent 100%)',
          }}
        />
      )}

      {/* Optional rotating celestial star astrolabe */}
      {showAstrolabe && (
        <svg
          viewBox="0 0 500 500"
          fill="none"
          className="animate-astrolabe absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vw] max-w-[660px] aspect-square opacity-24"
        >
          <circle
            cx="250"
            cy="250"
            r="236"
            stroke="#D4B062"
            strokeWidth="1"
            strokeDasharray="6 12"
          />
          <circle cx="250" cy="250" r="196" stroke="#E7CFA0" strokeWidth="0.9" opacity="0.7" />
          <rect x="112" y="112" width="276" height="276" stroke="#D4B062" strokeWidth="0.9" />
          <rect
            x="112"
            y="112"
            width="276"
            height="276"
            stroke="#E7CFA0"
            strokeWidth="0.9"
            transform="rotate(45 250 250)"
          />
          <circle cx="250" cy="14" r="4" fill="#E7CFA0" />
          <circle cx="250" cy="486" r="4" fill="#E7CFA0" />
          <circle cx="14" cy="250" r="4" fill="#E7CFA0" />
          <circle cx="486" cy="250" r="4" fill="#E7CFA0" />
        </svg>
      )}

      {/* Pure GPU radial-gradient luminous golden embers (zero box-shadow!) */}
      {list.map((p) => (
        <span
          key={p.id}
          className="animate-dust absolute bottom-0 rounded-full"
          style={{
            right: p.right,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDuration: p.duration,
            animationDelay: p.delay,
            background:
              'radial-gradient(circle, rgba(255,244,210,0.95) 0%, rgba(212,176,98,0.45) 45%, transparent 72%)',
          }}
        />
      ))}
    </div>
  );
}

/**
 * Arabic-safe snappy 3D kinetic word choreography (preserves cursive glyph joining!).
 * Faster duration & tighter stagger for instant, crisp visual response.
 */
interface KineticWordsProps {
  text: string;
  className?: string;
  wordClassName?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}

export function KineticWords({
  text,
  className = '',
  wordClassName = '',
  delay = 0,
  stagger = 0.042,
  immediate = false,
}: KineticWordsProps) {
  const words = text.split(' ');
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.1 });
  const shouldShow = immediate || inView;

  return (
    <span
      ref={ref}
      className={`inline-flex flex-wrap gap-x-[0.26em] gap-y-[0.06em] perspective-1000 ${className}`}
    >
      {words.map((word, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        return (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden py-[0.08em] -my-[0.08em]"
          >
            <motion.span
              className={`inline-block origin-bottom ${wordClassName}`}
              initial={{
                y: '115%',
                x: dir * 18,
                rotateX: 60,
                scale: 0.9,
                opacity: 0,
              }}
              animate={
                shouldShow
                  ? {
                      y: '0%',
                      x: 0,
                      rotateX: 0,
                      scale: 1,
                      opacity: 1,
                    }
                  : {
                      y: '115%',
                      x: dir * 18,
                      rotateX: 60,
                      scale: 0.9,
                      opacity: 0,
                    }
              }
              transition={{
                duration: 0.48,
                delay: delay + idx * stagger,
                ease: CINEMA_EASE,
              }}
            >
              {word}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Responsive 3D tilt card — zero interference with mobile touch scrolling (`touch-action: pan-y`).
 */
interface Tilt3DCardProps {
  children: ReactNode;
  className?: string;
  intensity?: number;
  glint?: boolean;
}

export function Tilt3DCard({
  children,
  className = '',
  intensity = 10,
  glint = false,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rotateX = useSpring(rawX, { stiffness: 300, damping: 24 });
  const rotateY = useSpring(rawY, { stiffness: 300, damping: 24 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    // Skip expensive tilt math during passive vertical touch scroll on mobile
    if (e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawY.set((px - 0.5) * intensity * 2);
    rawX.set(-(py - 0.5) * intensity * 2);
    el.style.setProperty('--spot-x', `${px * 100}%`);
    el.style.setProperty('--spot-y', `${py * 100}%`);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <div className="perspective-1200">
      <motion.div
        ref={cardRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d', touchAction: 'pan-y' }}
        className={`${glint ? 'card-glint' : ''} ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * High-FPS scroll-morphing architectural bridge transforming one section into the next.
 */
interface SectionMorphBridgeProps {
  fromColor: string;
  toColor: string;
  accentLabel?: string;
}

export function SectionMorphBridge({
  fromColor,
  toColor,
  accentLabel,
}: SectionMorphBridgeProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const archScaleY = useTransform(scrollYProgress, [0, 0.7, 1], [0.22, 1, 1.05]);
  const archScaleX = useTransform(scrollYProgress, [0, 0.7, 1], [0.62, 1.12, 1.2]);
  const diamondRotate = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const lineScaleX = useTransform(scrollYProgress, [0.1, 0.7], [0.15, 1]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative w-full h-14 sm:h-20 overflow-hidden -my-px pointer-events-none"
      style={{ backgroundColor: fromColor }}
    >
      {/* Pure GPU scaleY/scaleX curved horizon (much faster than clip-path ellipse on Android!) */}
      <motion.div
        style={{
          scaleX: archScaleX,
          scaleY: archScaleY,
          transformOrigin: '50% 100%',
          backgroundColor: toColor,
        }}
        className="absolute inset-x-[-10%] -bottom-1 h-[115%] rounded-t-[50%]"
      />
      <motion.div
        style={{ scaleX: lineScaleX }}
        className="absolute top-1/2 inset-x-0 h-[1px] bg-gradient-to-l from-transparent via-[#D4B062]/75 to-transparent"
      />
      <div className="absolute inset-0 flex items-center justify-center gap-3">
        <motion.span
          style={{ rotate: diamondRotate }}
          className="w-3 h-3 border border-[#E7CFA0] bg-[#D4B062]/30 block"
        />
        {accentLabel && (
          <span className="text-[11px] font-bold tracking-wider text-[#E7CFA0] bg-[#1F0204]/92 px-3 py-0.5 rounded-full border border-[#D4B062]/40">
            {accentLabel}
          </span>
        )}
        <motion.span
          style={{ rotate: diamondRotate }}
          className="w-3 h-3 border border-[#E7CFA0] bg-[#D4B062]/30 block"
        />
      </div>
    </div>
  );
}

/** Infinite continuous Arabic editorial marquee bridging Hero → Journey */
const MARQUEE_ITEMS = [
  'عمرة شعبان',
  'مكة المكرمة · 11 ليلة',
  'المدينة المنورة · 03 ليالٍ',
  '29 ديسمبر 2026 & 10 جانفي 2027',
  'إمكانية التقسيط دون تغيير السعر',
  'وكالة ثريا ترافل فرع تيارت',
];

export function KineticMarqueeStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => setActive(entries[0]?.isIntersecting ?? true),
      { rootMargin: '80px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`relative w-full bg-[#3A0508] border-y border-[#D4B062]/40 py-2.5 overflow-hidden select-none ${
        active ? '' : 'anim-paused'
      }`}
    >
      <div className="animate-marquee-rtl gap-9">
        {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="inline-flex items-center gap-7 text-xs sm:text-sm font-bold text-[#E7CFA0] whitespace-nowrap"
          >
            <span>{item}</span>
            <span className="w-1.5 h-1.5 rotate-45 bg-[#D4B062] shrink-0" />
          </span>
        ))}
      </div>
    </div>
  );
}

/** Smooth clip-path horizon reveal for blocks & headings */
interface MaskRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  immediate?: boolean;
}

export function MaskReveal({
  children,
  delay = 0,
  className = '',
  immediate = false,
}: MaskRevealProps) {
  if (immediate) {
    return (
      <span className={`block overflow-hidden ${className}`}>
        <motion.span
          className="block"
          initial={{ y: '105%', opacity: 0.15 }}
          animate={{ y: '0%', opacity: 1 }}
          transition={{ duration: 0.55, delay, ease: CINEMA_EASE }}
        >
          {children}
        </motion.span>
      </span>
    );
  }

  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '105%', opacity: 0.1 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, delay, ease: CINEMA_EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Smoothly rolling numerical counter for prices and totals */
interface AnimatedDZDProps {
  value: number;
  className?: string;
  animateOnMount?: boolean;
  triggerInView?: boolean;
}

export function AnimatedDZD({
  value,
  className = '',
  animateOnMount = false,
  triggerInView = false,
}: AnimatedDZDProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.25 });
  const prevValueRef = useRef<number>(
    animateOnMount || triggerInView ? Math.round(value * 0.65) : value
  );
  const [displayValue, setDisplayValue] = useState<number>(value);

  useEffect(() => {
    if (triggerInView && !isInView) return;

    const from = prevValueRef.current;
    const to = value;
    prevValueRef.current = to;

    if (from === to) {
      setDisplayValue(to);
      return;
    }

    const controls = animate(from, to, {
      duration: 0.48,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
    });

    return () => controls.stop();
  }, [value, isInView, triggerInView]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {displayValue.toLocaleString('en-US')} دج
    </span>
  );
}

/** Interactive spotlight handler (no-op for touch scrolling) */
export function handleSpotlightMove(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType === 'touch') return;
  const rect = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  e.currentTarget.style.setProperty('--spot-x', `${x}%`);
  e.currentTarget.style.setProperty('--spot-y', `${y}%`);
}
