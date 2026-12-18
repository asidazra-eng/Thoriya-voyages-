import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowLeft, CalendarDays, WalletCards } from 'lucide-react';
import { AGENCY_INFO, DEPARTURE_DATES, HERO_MEDIA } from '../data/umrahData';
import {
  AnimatedDZD,
  CINEMA_EASE,
  KineticMarqueeStrip,
  KineticWords,
  SacredAtmosphere,
  Tilt3DCard,
  handleSpotlightMove,
} from './MotionPrimitives';

const SHUTTER_PANELS = [0, 1, 2, 3, 4];

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  // Dramatic multi-layer opposite-direction scroll choreography (visible on mobile & desktop!)
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '28%']);
  const headlineLine1X = useTransform(scrollYProgress, [0, 1], ['0%', '34%']);
  const headlineLine2X = useTransform(scrollYProgress, [0, 1], ['0%', '-34%']);
  const headlineSkew = useTransform(scrollYProgress, [0, 1], [0, -8]);
  const archScale = useTransform(scrollYProgress, [0, 1], [0.96, 1.9]);
  const archRotate = useTransform(scrollYProgress, [0, 1], [0, 14]);
  const archOpacity = useTransform(scrollYProgress, [0, 0.8], [0.78, 0]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.05]);
  const cardY = useTransform(scrollYProgress, [0, 1], ['0%', '-28%']);
  const cardRotate = useTransform(scrollYProgress, [0, 1], [0, -5]);
  const veilClip = useTransform(
    scrollYProgress,
    [0.55, 1],
    ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)']
  );

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-[#1D0204]"
    >
      {/* Background Kaaba Layer with vertical scroll parallax */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 z-0 will-change-transform"
        aria-hidden="true"
      >
        <img
          src={HERO_MEDIA.kaabaNight}
          alt="الكعبة المشرفة في المسجد الحرام ليلاً"
          fetchPriority="high"
          decoding="async"
          className="w-full h-full object-cover object-center"
          referrerPolicy="no-referrer"
        />
      </motion.div>

      {/* Rich atmospheric contrast scrims */}
      <div
        className="absolute inset-0 z-[1] bg-gradient-to-b from-[#170103]/85 via-[#240204]/38 to-[#190203]/96"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 z-[1] bg-gradient-to-l from-[#2A0305]/84 via-[#2A0305]/30 to-transparent"
        aria-hidden="true"
      />

      {/* Living Golden Embers + Sweeping Cathedral Light Shaft + Celestial Astrolabe */}
      <SacredAtmosphere showRay showAstrolabe density="high" className="z-[2]" />

      {/* Scroll-expanding 3D Mihrab Arch framing the Kaaba (VISIBLE ON MOBILE & DESKTOP!) */}
      <motion.div
        style={{ scale: archScale, rotate: archRotate, opacity: archOpacity }}
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[3] pointer-events-none will-change-transform"
      >
        <div className="w-[78vw] max-w-[560px] h-[58vh] max-h-[660px] rounded-t-full border-2 border-[#E7CFA0]/45 shadow-[0_0_60px_rgba(212,176,98,0.18)]" />
        <div className="absolute inset-3 sm:inset-5 rounded-t-full border border-dashed border-[#D4B062]/45" />
      </motion.div>

      {/* Architectural 5-Panel Opening Shutter Reveal with Glowing Gold Seams */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[30] grid grid-cols-5 pointer-events-none"
      >
        {SHUTTER_PANELS.map((panel) => {
          const fromTop = panel % 2 === 0;
          return (
            <motion.div
              key={panel}
              initial={{ scaleY: 1 }}
              animate={{ scaleY: 0 }}
              transition={{
                duration: 0.58,
                delay: 0.05 + panel * 0.05,
                ease: [0.76, 0, 0.24, 1],
              }}
              style={{ transformOrigin: fromTop ? 'top center' : 'bottom center' }}
              className="w-full h-full bg-gradient-to-b from-[#2A0305] via-[#1B0203] to-[#2A0305] border-l border-[#E7CFA0]/40 first:border-l-0"
            />
          );
        })}
      </div>

      {/* Scroll-driven dark burgundy closing veil rising smoothly as Hero hands off to Madinah */}
      <motion.div
        aria-hidden="true"
        style={{ clipPath: veilClip }}
        className="absolute inset-0 z-[4] bg-[#1A0203]/75 pointer-events-none will-change-[clip-path]"
      />

      {/* Top breathing spacer */}
      <div className="h-20 md:h-24 shrink-0" />

      {/* Main Hero Foreground */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-10 py-6 md:py-10 flex-1 flex flex-col justify-center"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
          {/* Primary narrative & CTA */}
          <div className="lg:col-span-8 text-right">
            {/* Official Unaltered Logo Seal with Rotating Orbital Rings & SVG Gold Frame */}
            <motion.div
              initial={{ opacity: 0, x: 24, rotate: -3 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              transition={{ duration: 0.52, delay: 0.25, ease: CINEMA_EASE }}
              className="flex flex-wrap items-center gap-4 mb-6 md:mb-8"
            >
              <div className="relative p-2 rounded-2xl animate-levitate">
                {/* Rotating dashed ring around official logo */}
                <svg
                  viewBox="0 0 140 124"
                  className="animate-astrolabe absolute -inset-2 w-[calc(100%+1rem)] h-[calc(100%+1rem)] pointer-events-none opacity-65"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="70"
                    cy="62"
                    r="58"
                    stroke="#E7CFA0"
                    strokeWidth="1"
                    strokeDasharray="6 8"
                  />
                </svg>

                {/* Drawing gold border */}
                <svg
                  viewBox="0 0 120 102"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  fill="none"
                  aria-hidden="true"
                >
                  <motion.rect
                    x="1.5"
                    y="1.5"
                    width="117"
                    height="99"
                    rx="11"
                    stroke="#E7CFA0"
                    strokeWidth="2.2"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.72, delay: 0.3, ease: CINEMA_EASE }}
                  />
                </svg>

                <div className="w-24 sm:w-28 aspect-[1070/897] rounded-lg overflow-hidden shadow-[0_14px_32px_rgba(0,0,0,0.58)] bg-[#6A0202] shrink-0">
                  <img
                    src={AGENCY_INFO.logoSrc}
                    alt="الشعار الرسمي لوكالة Thoriya Voyages فرع تيارت"
                    fetchPriority="high"
                    decoding="async"
                    className="w-full h-full object-contain object-center"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm sm:text-base font-bold text-[#E7CFA0] tracking-wide">
                  {AGENCY_INFO.brandArabic}
                </p>
                <p className="text-xs sm:text-sm text-[#FAF6F0]/90">
                  عمرة شعبان{' '}
                  <span aria-hidden="true" className="mx-1.5 text-[#D4B062]">
                    ·
                  </span>
                  المدينة المنورة 03 ليالٍ
                  <span aria-hidden="true" className="mx-1.5 text-[#D4B062]">
                    ·
                  </span>
                  مكة المكرمة 11 ليلة
                </p>
              </div>
            </motion.div>

            {/* Kinetic Arabic Headline that SEPARATES dramatically left/right on scroll */}
            <h1
              className="font-display font-bold text-[#FDFBF8] leading-[1.2] tracking-normal [text-wrap:balance] text-shadow-hero"
              style={{ fontSize: 'clamp(2.55rem, 6vw, 5.15rem)' }}
            >
              <motion.span
                style={{ x: headlineLine1X, skewX: headlineSkew }}
                className="block will-change-transform"
              >
                <KineticWords
                  text="رحلة إلى بيت الله..."
                  immediate
                  delay={0.34}
                  stagger={0.055}
                />
              </motion.span>
              <motion.span
                style={{ x: headlineLine2X }}
                className="block will-change-transform mt-1"
              >
                <KineticWords
                  text="تبدأ بخطوة"
                  wordClassName="text-gold-liquid"
                  immediate
                  delay={0.52}
                  stagger={0.065}
                />
              </motion.span>
            </h1>

            {/* Supporting copy revealed by horizontal mask wipe */}
            <motion.p
              initial={{ opacity: 0, clipPath: 'inset(0% 0% 0% 100%)' }}
              animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
              transition={{ duration: 0.58, delay: 0.62, ease: CINEMA_EASE }}
              className="mt-5 max-w-2xl text-base sm:text-lg md:text-xl leading-relaxed text-[#FAF6F0]/92"
            >
              مع ثريا ترافل تورز — رفيقكم إلى رحلة العمر. باقة متكاملة من الجزائر إلى جدة،
              تشمل إقامة مريحة في المدينة المنورة ومكة المكرمة، مع حساب التكلفة فوراً وإرفاق
              جواز السفر بأمان.
            </motion.p>

            {/* Actions */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.72, ease: CINEMA_EASE }}
              className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-4"
            >
              <motion.a
                href="#booking"
                data-cursor="ابدأ"
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="btn-sheen inline-flex items-center justify-center gap-2.5 px-7 py-4 text-base font-extrabold text-[#2A0305] bg-gradient-to-l from-[#F3DFB4] via-[#D4B062] to-[#B98F3A] rounded-md shadow-[0_12px_30px_rgba(212,176,98,0.34)] transition-colors whitespace-nowrap"
              >
                <span className="relative z-10">احسب تكلفة رحلتك واحجز</span>
                <ArrowLeft className="w-4 h-4 shrink-0 relative z-10" />
              </motion.a>
              <motion.a
                href="#installment"
                data-cursor="التقسيط"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 text-base font-semibold text-[#FAF6F0] bg-[#43060A]/90 hover:bg-[#5C090D] border border-[#D4B062]/55 sm:backdrop-blur-sm rounded-md transition-colors whitespace-nowrap"
              >
                <WalletCards className="w-4 h-4 text-[#E7CFA0] shrink-0" />
                <span>تعرّف على عرض التقسيط</span>
              </motion.a>
            </motion.div>
          </div>

          {/* Interactive 3D Tilt Installment Card floating upward against scroll */}
          <motion.div
            style={{ y: cardY, rotateZ: cardRotate }}
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.56, delay: 0.48, ease: CINEMA_EASE }}
            className="lg:col-span-4 will-change-transform"
          >
            <Tilt3DCard intensity={10} glint className="rounded-xl">
              <aside
                onPointerMove={handleSpotlightMove}
                className="spotlight-card gold-border-beam rounded-xl bg-[#2A0305]/92 sm:backdrop-blur-md p-6 sm:p-7 shadow-[0_22px_54px_rgba(0,0,0,0.55)]"
              >
                <div className="relative z-10">
                  <div className="flex items-center gap-2.5 text-[#E7CFA0] text-sm font-bold mb-3">
                    <WalletCards className="w-4 h-4 shrink-0" />
                    <span>{AGENCY_INFO.installmentHeadline}</span>
                  </div>

                  <p className="font-display text-2xl sm:text-[1.72rem] leading-snug text-[#FDFBF8] mb-3">
                    «{AGENCY_INFO.installmentQuote}»
                  </p>

                  <p className="text-sm leading-relaxed text-[#FAF6F0]/82 pb-5 border-b border-[#D4B062]/25">
                    تُرتّب تفاصيل التقسيط مباشرةً مع الوكالة دون أي زيادة في السعر المعلن.
                  </p>

                  <div className="pt-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#E7CFA0]">
                      <CalendarDays className="w-4 h-4 shrink-0" />
                      <span>المواعيد المتاحة للانطلاق</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {DEPARTURE_DATES.map((d) => (
                        <div
                          key={d.id}
                          className="rounded-md bg-[#43060A]/92 border border-[#D4B062]/35 hover:border-[#E7CFA0] transition-colors px-3 py-2.5"
                        >
                          <p className="text-xs text-[#E7CFA0]/80">
                            {d.note.split('—')[0].trim()}
                          </p>
                          <p className="mt-0.5 text-sm font-bold text-[#FDFBF8] tabular-nums">
                            {d.shortLabel}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </aside>
            </Tilt3DCard>
          </motion.div>
        </div>
      </motion.div>

      {/* Bottom Summary Strip + Moving Editorial Marquee */}
      <div className="relative z-10">
        <div className="border-t border-[#D4B062]/25 bg-[#160102]/94 sm:backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#FAF6F0]/90">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <span>
                تبدأ من{' '}
                <strong className="text-[#E7CFA0] font-bold">
                  <AnimatedDZD value={239000} animateOnMount />
                </strong>
              </span>
              <span aria-hidden="true" className="text-[#D4B062]/50">
                |
              </span>
              <span>14 ليلة (3 المدينة + 11 مكة)</span>
              <span aria-hidden="true" className="hidden sm:inline text-[#D4B062]/50">
                |
              </span>
              <span className="text-[#E7CFA0] font-semibold">إمكانية التقسيط متوفرة</span>
            </div>

            <a
              href="#journey"
              data-cursor="اكتشف"
              className="inline-flex items-center gap-2.5 text-xs font-bold text-[#E7CFA0] hover:text-[#FDFBF8] transition-colors whitespace-nowrap"
            >
              <span>اسحب لبدء الرحلة</span>
              <span className="relative h-5 w-[1.5px] bg-[#D4B062]/30 overflow-hidden">
                <span className="absolute inset-0 bg-[#E7CFA0] animate-scroll-line" />
              </span>
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            </a>
          </div>
        </div>
        <KineticMarqueeStrip />
      </div>
    </section>
  );
}
