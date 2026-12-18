import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Bus, Plane } from 'lucide-react';
import { JOURNEY_CHAPTERS, ROUTE_STEPS } from '../data/umrahData';
import { SacredAtmosphere } from './MotionPrimitives';

gsap.registerPlugin(ScrollTrigger);
gsap.config({ force3D: true });
ScrollTrigger.config({ ignoreMobileResize: true });

const madinah = JOURNEY_CHAPTERS[0];
const makkah = JOURNEY_CHAPTERS[1];
const PANELS = [0, 1, 2, 3, 4];

/**
 * HIGH-FPS UNIFIED FULL-SCREEN PINNED CINEMA THEATER (MOBILE + DESKTOP)
 *
 * Keeps 100% of the 3-act choreography (5-panel Madinah reconstruction ->
 * animated golden SVG route with plane -> Makkah circular compass iris portal
 * + tilted lantern card) while using pure GPU transforms, tight pin distances,
 * instant 0.22s scrub responsiveness, and zero layout-thrashing properties.
 */
export default function JourneyExperience() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  // Pre-decode Makkah & Madinah images silently before user reaches the pinned scene
  useEffect(() => {
    [madinah.primaryImage, makkah.primaryImage, makkah.secondaryImage].forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }, []);

  useLayoutEffect(() => {
    const isDesktop = window.innerWidth >= 1024;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stageRef.current,
          start: 'top top',
          end: isDesktop ? '+=235%' : '+=195%',
          scrub: 0.22,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Pure GPU initial states (removed slice rotation & heavy box-shadow repaints!)
      gsap.set('.j-mad-0', { yPercent: -104, opacity: 0.3 });
      gsap.set('.j-mad-1', { yPercent: 104, opacity: 0.3 });
      gsap.set('.j-mad-2', { yPercent: -98, opacity: 0.3 });
      gsap.set('.j-mad-3', { yPercent: 100, opacity: 0.3 });
      gsap.set('.j-mad-4', { yPercent: -104, opacity: 0.3 });
      gsap.set('.j-mad-scrim', { opacity: 0 });
      gsap.set('.j-mad-title-a', { xPercent: 32, opacity: 0 });
      gsap.set('.j-mad-title-b', { xPercent: -32, opacity: 0 });
      gsap.set('.j-mad-sub', { y: 24, opacity: 0 });

      gsap.set('.j-route-stage', { opacity: 0, scale: 0.94 });
      gsap.set('.j-route-arc', { strokeDashoffset: 920 });
      gsap.set('.j-route-plane', { opacity: 0, scale: 0.5, x: 0, y: 0 });
      gsap.set('.j-route-node', { y: 24, scale: 0.9, opacity: 0 });

      gsap.set('.j-makkah-iris', { clipPath: 'circle(0% at 50% 50%)' });
      gsap.set('.j-compass-outer', { scale: 0.16, rotation: -50, opacity: 0 });
      gsap.set('.j-compass-inner', { scale: 0.16, rotation: 70, opacity: 0 });
      gsap.set('.j-makkah-title', { y: 38, opacity: 0 });
      gsap.set('.j-makkah-line1', { xPercent: -24, opacity: 0 });
      gsap.set('.j-makkah-line2', { xPercent: 24, opacity: 0 });
      gsap.set('.j-lantern-card', {
        xPercent: -36,
        yPercent: 36,
        rotation: -10,
        scale: 0.78,
        opacity: 0,
      });

      gsap.set('.j-scrub-fill', { scaleX: 0, transformOrigin: '100% 50%' });

      // Total timeline = 3.2s (snappy, punchy, zero sluggish dead holds!)
      tl.to('.j-scrub-fill', { scaleX: 1, ease: 'none', duration: 3.2 }, 0);

      // ── ACT 1 (0.0 → 0.85): 5 Slices Slam Together to Reconstruct Madinah ──
      tl.to(
        '.j-mad-0, .j-mad-1, .j-mad-2, .j-mad-3, .j-mad-4',
        {
          yPercent: 0,
          opacity: 1,
          stagger: 0.035,
          ease: 'power2.out',
          duration: 0.68,
        },
        0
      )
        .to('.j-mad-scrim', { opacity: 1, duration: 0.34 }, 0.32)
        .to(
          '.j-mad-title-a',
          { xPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.44 },
          0.34
        )
        .to(
          '.j-mad-title-b',
          { xPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.44 },
          0.4
        )
        .to('.j-mad-sub', { y: 0, opacity: 1, ease: 'power2.out', duration: 0.36 }, 0.48);

      // ── ACT 2 (1.02 → 1.98): Panels TEAR OPEN Revealing Animated SVG Route ──
      tl.to(
        '.j-route-stage',
        { opacity: 1, scale: 1, ease: 'power2.out', duration: 0.28 },
        1.0
      )
        .to('.j-mad-title-a', { xPercent: -48, opacity: 0, duration: 0.24 }, 1.0)
        .to('.j-mad-title-b', { xPercent: 48, opacity: 0, duration: 0.24 }, 1.0)
        .to('.j-mad-sub', { y: 28, opacity: 0, duration: 0.22 }, 1.0)
        .to('.j-mad-scrim', { opacity: 0, duration: 0.2 }, 1.02)
        .to(
          '.j-mad-0, .j-mad-2, .j-mad-4',
          { yPercent: -115, ease: 'power2.inOut', duration: 0.56, stagger: 0.025 },
          1.06
        )
        .to(
          '.j-mad-1, .j-mad-3',
          { yPercent: 115, ease: 'power2.inOut', duration: 0.56, stagger: 0.025 },
          1.06
        )
        .to('.j-route-arc', { strokeDashoffset: 0, ease: 'power1.inOut', duration: 0.68 }, 1.24)
        .to('.j-route-plane', { opacity: 1, scale: 1, duration: 0.16 }, 1.28)
        .to('.j-route-plane', { x: -160, y: -36, duration: 0.34, ease: 'power1.out' }, 1.28)
        .to('.j-route-plane', { x: -320, y: 0, duration: 0.34, ease: 'power1.in' }, 1.62)
        .to(
          '.j-route-node',
          {
            y: 0,
            scale: 1,
            opacity: 1,
            stagger: 0.045,
            ease: 'power2.out',
            duration: 0.32,
          },
          1.34
        );

      // ── ACT 3 (2.06 → 3.2): Makkah EXPLODES via Circular Golden Compass Iris ──
      tl.to(
        '.j-compass-outer',
        {
          scale: isDesktop ? 1.5 : 1.08,
          rotation: 110,
          opacity: 0.92,
          ease: 'power2.out',
          duration: 0.58,
        },
        2.06
      )
        .to(
          '.j-compass-inner',
          {
            scale: isDesktop ? 1.32 : 0.95,
            rotation: -120,
            opacity: 0.88,
            ease: 'power2.out',
            duration: 0.58,
          },
          2.06
        )
        .to(
          '.j-makkah-iris',
          { clipPath: 'circle(105% at 50% 50%)', ease: 'power2.inOut', duration: 0.72 },
          2.08
        )
        .to('.j-compass-outer, .j-compass-inner', { opacity: 0, scale: 2.1, duration: 0.3 }, 2.58)
        .to('.j-makkah-title', { y: 0, opacity: 1, ease: 'power2.out', duration: 0.42 }, 2.48)
        .to('.j-makkah-line1', { xPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.4 }, 2.52)
        .to('.j-makkah-line2', { xPercent: 0, opacity: 1, ease: 'power2.out', duration: 0.4 }, 2.58)
        .to(
          '.j-lantern-card',
          {
            xPercent: 0,
            yPercent: 0,
            rotation: -2,
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            duration: 0.48,
          },
          2.54
        )
        .to({}, { duration: 0.2 });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="journey"
      ref={sectionRef}
      className="relative bg-[#1A0203] overflow-x-clip"
    >
      {/* Full-Screen Pinned Cinema Stage (MOBILE + DESKTOP!) */}
      <div
        ref={stageRef}
        className="relative h-[100svh] w-full overflow-hidden bg-[#1D0204]"
      >
        {/* Lightweight auto-pausing golden dust & ray */}
        <SacredAtmosphere showRay density="low" className="z-[15] opacity-65" />

        {/* ── BACK LAYER (ACT 2): Burgundy Animated SVG Route World ── */}
        <div className="j-route-stage absolute inset-0 z-10 bg-[#2A0306] islamic-lattice flex flex-col items-center justify-center px-4 sm:px-10 lg:px-16 text-center">
          <div className="max-w-5xl w-full space-y-6 sm:space-y-9">
            <div className="space-y-1.5">
              <p className="text-xs sm:text-sm font-bold text-[#E7CFA0] tracking-wide">
                مسار الرحلة الرسمية · 14 ليلة مباركة
              </p>
              <h3 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold text-[#FDFBF8]">
                من طيبة الطيبة إلى أمّ القرى
              </h3>
            </div>

            <div className="relative w-full">
              <svg
                viewBox="0 0 900 140"
                className="w-full h-20 sm:h-28 overflow-visible"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="jRouteGrad" x1="100%" y1="0%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#946D23" />
                    <stop offset="50%" stopColor="#FFF3CF" />
                    <stop offset="100%" stopColor="#D4B062" />
                  </linearGradient>
                </defs>
                <path
                  d="M 830 96 C 660 -15, 240 -15, 70 96"
                  stroke="rgba(212,176,98,0.28)"
                  strokeWidth="2"
                  strokeDasharray="6 10"
                />
                <path
                  className="j-route-arc"
                  d="M 830 96 C 660 -15, 240 -15, 70 96"
                  stroke="url(#jRouteGrad)"
                  strokeWidth="4.5"
                  strokeDasharray="920"
                  strokeLinecap="round"
                />
                <circle cx="830" cy="96" r="9" fill="#D4B062" />
                <circle cx="70" cy="96" r="9" fill="#FFF3CF" />
              </svg>

              <div
                aria-hidden="true"
                className="j-route-plane hidden sm:flex absolute right-[12%] top-[52%] w-10 h-10 rounded-full bg-[#E7CFA0] text-[#2A0305] items-center justify-center"
              >
                <Plane className="w-5 h-5 -rotate-90" />
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 text-right">
              {ROUTE_STEPS.map((step, idx) => (
                <div
                  key={step.id}
                  className="j-route-node flex items-center gap-2.5 sm:gap-3.5 rounded-xl bg-[#1F0204]/90 border border-[#D4B062]/35 p-3 sm:p-4"
                >
                  <span className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#43060A] border border-[#D4B062]/60 text-[#E7CFA0] flex items-center justify-center shrink-0">
                    {step.mode === 'plane' ? (
                      <Plane className="w-4 h-4 sm:w-5 sm:h-5" />
                    ) : (
                      <Bus className="w-4 h-4 sm:w-5 sm:h-5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] sm:text-xs text-[#E7CFA0]/85">
                      المرحلة {idx + 1} · {step.mode === 'plane' ? 'جواً' : 'براً'}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#FDFBF8] truncate">
                      {step.from} ← {step.to}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── MID LAYER (ACT 1): Madinah 5-Panel GPU Split-Image Reconstruction ── */}
        <div className="absolute inset-0 z-20 pointer-events-none">
          {PANELS.map((idx) => (
            <div
              key={idx}
              className={`j-mad-${idx} absolute top-0 bottom-0 bg-no-repeat border-l border-[#E7CFA0]/30 first:border-l-0 will-change-transform`}
              style={{
                left: `${idx * 20}%`,
                width: '20.5%',
                backgroundImage: `url(${madinah.primaryImage})`,
                backgroundSize: '500% 100%',
                backgroundPosition: `${idx * 25}% 50%`,
              }}
              role={idx === 2 ? 'img' : undefined}
              aria-label={idx === 2 ? madinah.primaryAlt : undefined}
            />
          ))}

          <div
            aria-hidden="true"
            className="j-mad-scrim absolute inset-0 bg-gradient-to-t from-[#190203]/92 via-[#190203]/28 to-[#190203]/55"
          />

          <div className="absolute inset-0 flex flex-col justify-end pb-20 sm:pb-24 px-5 sm:px-12 lg:px-20 max-w-4xl">
            <div className="j-mad-title-a">
              <p className="text-xs sm:text-sm font-bold text-[#E7CFA0] mb-1.5 tracking-wide">
                المشهد الأول · {madinah.nightsLabel} إقامة
              </p>
              <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl font-bold text-[#FDFBF8] text-shadow-hero leading-tight">
                {madinah.city}
              </h2>
            </div>
            <div className="j-mad-title-b mt-1.5">
              <p className="font-display text-2xl sm:text-3xl text-gold-liquid font-bold">
                {madinah.hotel}
              </p>
            </div>
            <p className="j-mad-sub mt-2.5 text-sm sm:text-lg leading-relaxed text-[#FAF6F0]/90 max-w-2xl">
              {madinah.description}
            </p>
          </div>
        </div>

        {/* ── TOP LAYER (ACT 3): Makkah Expanding Circular Iris Portal ── */}
        <div className="j-makkah-iris absolute inset-0 z-30 overflow-hidden bg-[#1D0204] will-change-[clip-path]">
          <img
            src={makkah.primaryImage}
            alt={makkah.primaryAlt}
            decoding="async"
            className="w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#180203]/94 via-[#180203]/30 to-[#180203]/50"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-l from-[#240204]/78 via-transparent to-transparent"
          />

          {/* Floating Diagonally-Entering Lantern Detail Card (MOBILE + DESKTOP!) */}
          <div className="j-lantern-card absolute top-20 sm:top-auto sm:bottom-20 left-4 sm:left-12 lg:left-20 w-36 sm:w-64 lg:w-72 aspect-[4/3] rounded-2xl overflow-hidden border-2 border-[#E7CFA0]/80 shadow-[0_18px_42px_rgba(0,0,0,0.65)]">
            <img
              src={makkah.secondaryImage}
              alt={makkah.secondaryAlt}
              decoding="async"
              className="w-full h-full object-cover object-center"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="j-makkah-title absolute inset-0 flex flex-col justify-end pb-20 sm:pb-24 px-5 sm:px-12 lg:px-20 max-w-4xl">
            <p className="text-xs sm:text-sm font-bold text-[#E7CFA0] mb-1.5 tracking-wide">
              المشهد الثاني · {makkah.nightsLabel} إقامة
            </p>
            <h2 className="j-makkah-line1 font-display text-4xl sm:text-6xl lg:text-7xl font-bold text-[#FDFBF8] text-shadow-hero leading-tight">
              {makkah.city}
            </h2>
            <p className="j-makkah-line2 font-display text-2xl sm:text-3xl text-gold-liquid font-bold mt-1.5">
              {makkah.hotel}
            </p>
            <p className="text-sm sm:text-lg leading-relaxed text-[#FAF6F0]/90 max-w-2xl mt-2.5">
              {makkah.description}
            </p>
          </div>
        </div>

        {/* ── Counter-Rotating Golden Compass Portal Rings ── */}
        <svg
          viewBox="0 0 400 400"
          aria-hidden="true"
          className="j-compass-outer pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[78vw] max-w-[400px] aspect-square z-40"
          fill="none"
        >
          <circle
            cx="200"
            cy="200"
            r="182"
            stroke="#FFF3CF"
            strokeWidth="2"
            strokeDasharray="10 12"
          />
          <circle cx="200" cy="200" r="154" stroke="#D4B062" strokeWidth="1.4" />
        </svg>
        <svg
          viewBox="0 0 400 400"
          aria-hidden="true"
          className="j-compass-inner pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[66vw] max-w-[330px] aspect-square z-40"
          fill="none"
        >
          <rect x="76" y="76" width="248" height="248" stroke="#E7CFA0" strokeWidth="1.4" />
          <rect
            x="76"
            y="76"
            width="248"
            height="248"
            stroke="#D4B062"
            strokeWidth="1.2"
            transform="rotate(45 200 200)"
          />
        </svg>

        {/* ── Pure GPU Scrubbing Progress Bar (no layout-reflowing right% dot!) ── */}
        <div
          ref={railRef}
          className="absolute bottom-5 sm:bottom-7 inset-x-5 sm:inset-x-12 lg:inset-x-20 z-50 flex items-center justify-between gap-4 pointer-events-none"
        >
          <span className="text-[11px] sm:text-xs font-bold text-[#E7CFA0] whitespace-nowrap">
            01 المدينة
          </span>
          <div className="relative flex-1 h-[3.5px] bg-[#FAF6F0]/22 rounded-full overflow-hidden">
            <div className="j-scrub-fill h-full w-full bg-gradient-to-l from-[#FFF3CF] via-[#D4B062] to-[#946D23] rounded-full" />
          </div>
          <span className="text-[11px] sm:text-xs font-bold text-[#E7CFA0] whitespace-nowrap">
            02 مكة
          </span>
        </div>
      </div>
    </section>
  );
}
