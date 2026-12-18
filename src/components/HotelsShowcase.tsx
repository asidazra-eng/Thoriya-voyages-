import { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, Building2, Check, MapPin } from 'lucide-react';
import { JOURNEY_CHAPTERS } from '../data/umrahData';
import {
  CINEMA_EASE,
  KineticWords,
  SacredAtmosphere,
  Tilt3DCard,
} from './MotionPrimitives';

const LOUVER_BLINDS = [0, 1, 2, 3, 4];
const DIAL_CIRCUMFERENCE = 2 * Math.PI * 36;

export default function HotelsShowcase() {
  const [activeId, setActiveId] = useState<'madinah' | 'makkah'>('madinah');
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const watermarkX = useTransform(scrollYProgress, [0, 1], ['-18%', '18%']);
  const stageY = useTransform(scrollYProgress, [0, 1], [34, -34]);

  const active =
    JOURNEY_CHAPTERS.find((c) => c.id === activeId) ?? JOURNEY_CHAPTERS[0];
  const isMakkah = activeId === 'makkah';
  const nightsFraction = active.nights / 14;
  const strokeDashoffset = DIAL_CIRCUMFERENCE * (1 - nightsFraction);

  return (
    <motion.section
      id="hotels"
      ref={sectionRef}
      animate={{
        backgroundColor: isMakkah ? '#1F0204' : '#FAF6F0',
        color: isMakkah ? '#FDFBF8' : '#211111',
      }}
      transition={{ duration: 0.72, ease: CINEMA_EASE }}
      className="relative py-20 sm:py-28 overflow-x-clip"
    >
      {/* Living ambient embers & light sweep when toggled to Makkah nocturnal atmosphere */}
      <SacredAtmosphere
        showRay={isMakkah}
        density="low"
        className={`transition-opacity duration-700 ${isMakkah ? 'opacity-80' : 'opacity-0'}`}
      />

      {/* Giant scroll-drifting architectural number watermark */}
      <motion.div
        aria-hidden="true"
        style={{ x: watermarkX }}
        className={`pointer-events-none select-none absolute top-10 sm:top-16 right-0 font-display font-bold leading-none whitespace-nowrap will-change-transform ${
          isMakkah ? 'text-[#E7CFA0]/[0.06]' : 'text-[#43060A]/[0.055]'
        }`}
      >
        <span style={{ fontSize: 'clamp(7rem, 22vw, 18rem)' }}>
          {active.nights < 10 ? `0${active.nights}` : active.nights} ليلة
        </span>
      </motion.div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Heading + Environment-Shifting Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-7 mb-12">
          <div className="max-w-2xl">
            <p
              className={`text-sm font-bold mb-2 transition-colors duration-500 ${
                isMakkah ? 'text-[#E7CFA0]' : 'text-[#760C11]'
              }`}
            >
              الإقامة المعتمدة · يتغيّر المشهد والألوان مع كل اختيار
            </p>
            <h2
              className="font-display font-bold leading-tight [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.1rem, 4.3vw, 3.4rem)' }}
            >
              <KineticWords text="فنادق الرحلة المختارة" />
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="فنادق الرحلة"
            className={`inline-flex items-center gap-1.5 p-1.5 rounded-xl border self-start lg:self-auto transition-colors duration-500 shadow-lg ${
              isMakkah
                ? 'bg-[#360407] border-[#D4B062]/45'
                : 'bg-[#EFE6D8] border-[#DFD2BE]'
            }`}
          >
            {JOURNEY_CHAPTERS.map((hotel) => {
              const selected = hotel.id === activeId;
              return (
                <button
                  key={hotel.id}
                  type="button"
                  role="tab"
                  data-cursor="استعرض"
                  aria-selected={selected}
                  onClick={() => setActiveId(hotel.id)}
                  className={`relative px-4 sm:px-6 py-3 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selected
                      ? isMakkah
                        ? 'text-[#2A0305]'
                        : 'text-[#FDFBF8]'
                      : isMakkah
                      ? 'text-[#E7CFA0]/85 hover:text-[#FDFBF8]'
                      : 'text-[#4A3535] hover:text-[#211111]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="hotelEnvPill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className={`absolute inset-0 rounded-lg shadow-md ${
                        isMakkah
                          ? 'bg-gradient-to-l from-[#F3DFB4] to-[#D4B062]'
                          : 'bg-gradient-to-l from-[#5C090D] to-[#340407]'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{hotel.hotel}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric 3D Editorial Stage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Main Photo Stage in Tilt3DCard with 5-Row Staggered Louver Blind Wipe */}
          <motion.div style={{ y: stageY }} className="lg:col-span-7 relative pb-8 sm:pb-0 will-change-transform">
            <Tilt3DCard intensity={9} glint className="rounded-2xl">
              <div className="relative aspect-[16/11] w-full rounded-2xl overflow-hidden bg-[#190203] shadow-[0_32px_80px_rgba(0,0,0,0.38)] border-2 border-[#D4B062]/40">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`img-${active.id}`}
                    src={active.primaryImage}
                    alt={active.primaryAlt}
                    decoding="async"
                    loading="lazy"
                    initial={{ scale: 1.06, opacity: 0.45 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.98, opacity: 0.35 }}
                    transition={{ duration: 0.38, ease: CINEMA_EASE }}
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                </AnimatePresence>

                {/* 5 Alternating Horizontal Louver Blinds slamming & wiping on every switch */}
                <AnimatePresence mode="sync">
                  <div
                    key={`blinds-${active.id}`}
                    aria-hidden="true"
                    className="absolute inset-0 grid grid-rows-5 pointer-events-none z-10"
                  >
                    {LOUVER_BLINDS.map((row) => (
                      <motion.div
                        key={row}
                        initial={{ scaleX: 1 }}
                        animate={{ scaleX: 0 }}
                        transition={{
                          duration: 0.42,
                          delay: row * 0.05,
                          ease: [0.76, 0, 0.24, 1],
                        }}
                        style={{
                          transformOrigin: row % 2 === 0 ? 'right center' : 'left center',
                        }}
                        className={`w-full h-full border-b border-[#E7CFA0]/35 last:border-b-0 ${
                          isMakkah ? 'bg-[#340407]' : 'bg-[#43060A]'
                        }`}
                      />
                    ))}
                  </div>
                </AnimatePresence>

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#190203]/75 via-transparent to-transparent pointer-events-none"
                />
              </div>
            </Tilt3DCard>

            {/* 3D Y-Axis Flipping Companion Photo — NOW VISIBLE ON BOTH MOBILE & DESKTOP! */}
            <div className="absolute -bottom-2 sm:-bottom-8 -left-1 sm:-left-6 w-32 sm:w-52 aspect-[4/3] perspective-1200 z-20">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`flip-${active.id}`}
                  initial={{ rotateY: -135, scale: 0.8, opacity: 0 }}
                  animate={{ rotateY: 0, scale: 1, opacity: 1 }}
                  exit={{ rotateY: 135, scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.44, ease: CINEMA_EASE }}
                  className="w-full h-full rounded-xl overflow-hidden border-2 border-[#E7CFA0]/85 shadow-[0_18px_40px_rgba(0,0,0,0.5)] bg-[#1D0204]"
                >
                  <img
                    src={active.secondaryImage}
                    alt={active.secondaryAlt}
                    decoding="async"
                    loading="lazy"
                    className="w-full h-full object-cover object-center"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Hotel Telemetry Column with Animated Orbiting SVG Night-Ratio Dial */}
          <div className="lg:col-span-5 space-y-6 pt-2 lg:pt-0">
            <div className="flex items-center gap-5">
              <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0">
                <svg viewBox="0 0 88 88" className="w-full h-full -rotate-90" fill="none">
                  <circle
                    cx="44"
                    cy="44"
                    r="36"
                    stroke={isMakkah ? 'rgba(212,176,98,0.22)' : 'rgba(92,9,13,0.16)'}
                    strokeWidth="6"
                  />
                  <motion.circle
                    cx="44"
                    cy="44"
                    r="36"
                    stroke={isMakkah ? '#F3DFB4' : '#760C11'}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={DIAL_CIRCUMFERENCE}
                    animate={{ strokeDashoffset }}
                    transition={{ duration: 0.9, ease: CINEMA_EASE }}
                  />
                </svg>

                {/* Ambient rotating dashed orbit */}
                <svg
                  viewBox="0 0 110 110"
                  aria-hidden="true"
                  className="animate-astrolabe absolute -inset-2 w-[calc(100%+1rem)] h-[calc(100%+1rem)] pointer-events-none opacity-45"
                  fill="none"
                >
                  <circle
                    cx="55"
                    cy="55"
                    r="52"
                    stroke={isMakkah ? '#E7CFA0' : '#760C11'}
                    strokeWidth="1"
                    strokeDasharray="4 8"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={active.nights}
                      initial={{ rotateX: 90, opacity: 0 }}
                      animate={{ rotateX: 0, opacity: 1 }}
                      exit={{ rotateX: -90, opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      className="text-2xl sm:text-3xl font-extrabold tabular-nums leading-none"
                    >
                      {active.nights < 10 ? `0${active.nights}` : active.nights}
                    </motion.span>
                  </AnimatePresence>
                  <span
                    className={`text-[10px] font-semibold mt-0.5 ${
                      isMakkah ? 'text-[#E7CFA0]' : 'text-[#735C5C]'
                    }`}
                  >
                    من 14 ليلة
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <p
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                    isMakkah ? 'text-[#E7CFA0]' : 'text-[#760C11]'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{active.city}</span>
                </p>
                <AnimatePresence mode="wait">
                  <motion.p
                    key={`name-${active.id}`}
                    initial={{ x: 28, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -28, opacity: 0 }}
                    transition={{ duration: 0.4, ease: CINEMA_EASE }}
                    className="font-display text-3xl sm:text-4xl font-bold leading-snug"
                  >
                    {active.hotel}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`desc-${active.id}`}
                initial={{ opacity: 0, y: 18, clipPath: 'inset(0% 0% 100% 0%)' }}
                animate={{ opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.48, ease: CINEMA_EASE }}
                className="space-y-5"
              >
                <p
                  className={`text-base leading-relaxed ${
                    isMakkah ? 'text-[#FAF6F0]/88' : 'text-[#4A3535]'
                  }`}
                >
                  {active.description}
                </p>

                <ul className="space-y-3 pt-4 border-t border-current/15">
                  {active.highlights.map((item, idx) => (
                    <motion.li
                      key={item}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.38, delay: 0.1 + idx * 0.09, ease: CINEMA_EASE }}
                      className="flex items-start gap-3 text-sm sm:text-base"
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          isMakkah
                            ? 'bg-[#D4B062] text-[#2A0305]'
                            : 'bg-[#43060A] text-[#E7CFA0]'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                      </span>
                      <span>{item}</span>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>

            <div className="pt-4 flex flex-wrap items-center gap-4">
              <motion.button
                type="button"
                data-cursor="بدّل"
                whileHover={{ x: -3 }}
                whileTap={{ scale: 0.96 }}
                onClick={() =>
                  setActiveId((p) => (p === 'madinah' ? 'makkah' : 'madinah'))
                }
                className={`inline-flex items-center gap-2 text-sm font-bold cursor-pointer transition-colors ${
                  isMakkah
                    ? 'text-[#E7CFA0] hover:text-[#FDFBF8]'
                    : 'text-[#760C11] hover:text-[#43060A]'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>
                  {isMakkah ? 'انتقل إلى فندق المدينة المركزية' : 'انتقل إلى فندق شذى الوسام 1'}
                </span>
              </motion.button>

              <motion.a
                href="#rooms"
                data-cursor="الأسعار"
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className={`btn-sheen inline-flex items-center gap-2 px-5 py-3 rounded-md text-sm font-bold transition-colors shadow-lg ${
                  isMakkah
                    ? 'bg-[#D4B062] hover:bg-[#E7CFA0] text-[#2A0305]'
                    : 'bg-[#43060A] hover:bg-[#5C090D] text-[#FDFBF8]'
                }`}
              >
                <span className="relative z-10">استعرض أسعار الغرف</span>
                <ArrowLeft className="w-4 h-4 relative z-10" />
              </motion.a>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
