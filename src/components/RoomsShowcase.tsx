import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, Baby, Check } from 'lucide-react';
import { CHILD_PRICING, ROOM_OPTIONS, RoomOption } from '../data/umrahData';
import {
  AnimatedDZD,
  CINEMA_EASE,
  KineticWords,
  Tilt3DCard,
  handleSpotlightMove,
} from './MotionPrimitives';

interface RoomsShowcaseProps {
  selectedRoomId: RoomOption['id'];
  onSelectRoom: (id: RoomOption['id'], shouldScroll?: boolean) => void;
}

export default function RoomsShowcase({
  selectedRoomId,
  onSelectRoom,
}: RoomsShowcaseProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // Opposing giant scroll-scrubbed watermark ribbons behind the room cards
  const ribbonTopX = useTransform(scrollYProgress, [0, 1], ['14%', '-14%']);
  const ribbonBottomX = useTransform(scrollYProgress, [0, 1], ['-14%', '14%']);

  return (
    <section
      id="rooms"
      ref={sectionRef}
      className="relative bg-[#F2EBE0] text-[#211111] py-20 sm:py-28 border-y border-[#E5D9C6] overflow-x-clip"
    >
      {/* Opposing background architectural price typography */}
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden opacity-[0.045]">
        <motion.p
          style={{ x: ribbonTopX }}
          className="font-display font-bold whitespace-nowrap text-[6rem] sm:text-[10rem] leading-none pt-10 text-[#43060A] will-change-transform"
        >
          239,000 · 260,000 · 305,000 · 450,000
        </motion.p>
        <motion.p
          style={{ x: ribbonBottomX }}
          className="font-display font-bold whitespace-nowrap text-[6rem] sm:text-[10rem] leading-none mt-[46vh] text-[#946D23] will-change-transform"
        >
          رباعية · ثلاثية · ثنائية · فردية
        </motion.p>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-[#760C11] mb-2">
              أسعار الباقة حسب نوع الغرفة · اضغط على أي بطاقة لتوسيعها
            </p>
            <h2
              className="font-display font-bold leading-tight [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.1rem, 4.2vw, 3.35rem)' }}
            >
              <KineticWords text="اختر الغرفة المناسبة لك" />
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#4A3535] max-w-md">
            الأسعار للفرد الواحد وتشمل 03 ليالٍ بالمدينة المنورة و11 ليلة بمكة المكرمة مع
            إمكانية التقسيط دون تغيير في السعر.
          </p>
        </div>

        {/* Desktop Expanding Architectural Accordion Strip with 3D Fan-In */}
        <div className="hidden lg:flex items-stretch gap-3.5 min-h-[410px] perspective-1200">
          {ROOM_OPTIONS.map((room, idx) => {
            const isSelected = room.id === selectedRoomId;
            return (
              <motion.div
                key={room.id}
                initial={{
                  opacity: 0,
                  y: 70,
                  rotateY: idx < 2 ? 28 : -28,
                  rotateZ: (idx - 1.5) * 4,
                }}
                whileInView={{ opacity: 1, y: 0, rotateY: 0, rotateZ: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                animate={{ flex: isSelected ? 2.25 : 1 }}
                transition={{
                  opacity: { duration: 0.36, delay: idx * 0.045 },
                  y: { duration: 0.48, delay: idx * 0.045, ease: CINEMA_EASE },
                  rotateY: { duration: 0.48, delay: idx * 0.045, ease: CINEMA_EASE },
                  rotateZ: { duration: 0.48, delay: idx * 0.045, ease: CINEMA_EASE },
                  flex: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
                }}
                className="min-w-0 flex"
              >
                <Tilt3DCard
                  intensity={8}
                  glint={isSelected}
                  className="w-full h-full rounded-2xl"
                >
                  <button
                    type="button"
                    data-cursor={isSelected ? 'مختارة' : 'اختر'}
                    onClick={() => onSelectRoom(room.id, false)}
                    onPointerMove={handleSpotlightMove}
                    aria-pressed={isSelected}
                    className={`spotlight-card relative w-full h-full rounded-2xl p-7 text-right flex flex-col justify-between overflow-hidden cursor-pointer transition-colors duration-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B062] ${
                      isSelected
                        ? 'gold-border-beam bg-gradient-to-br from-[#4A070C] via-[#310306] to-[#1F0204] text-[#FDFBF8] shadow-[0_32px_76px_rgba(48,3,6,0.44)]'
                        : 'bg-[#FDFBF8] border border-[#E5D9C6] text-[#211111] hover:border-[#B98F3A]'
                    }`}
                  >
                    {/* Top Index + Bouncing Capacity Dots */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          isSelected ? 'text-[#E7CFA0]' : 'text-[#760C11]'
                        }`}
                      >
                        0{idx + 1}
                      </span>

                      <div className="flex items-center gap-1.5" aria-label={room.occupancyLabel}>
                        {Array.from({ length: room.capacity }).map((_, dotIdx) => (
                          <motion.span
                            key={dotIdx}
                            animate={{
                              scale: isSelected ? [1, 1.35, 1.15] : 1,
                              backgroundColor: isSelected ? '#F3DFB4' : '#760C11',
                            }}
                            transition={{ delay: dotIdx * 0.07, duration: 0.35 }}
                            className="w-2.5 h-2.5 rounded-full block"
                          />
                        ))}
                      </div>
                    </div>

                    {/* Middle Content */}
                    <div className="relative z-10 my-auto py-8 space-y-3">
                      <p
                        className={`text-xs font-semibold ${
                          isSelected ? 'text-[#E7CFA0]/88' : 'text-[#735C5C]'
                        }`}
                      >
                        {room.occupancyLabel}
                      </p>
                      <h3 className="font-display text-3xl xl:text-4xl font-bold whitespace-nowrap">
                        {room.name}
                      </h3>

                      <motion.div
                        animate={{
                          opacity: isSelected ? 1 : 0,
                          y: isSelected ? 0 : 14,
                          height: isSelected ? 'auto' : 0,
                        }}
                        transition={{ duration: 0.38, ease: CINEMA_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="text-sm xl:text-base leading-relaxed text-[#FAF6F0]/88 max-w-sm pt-1">
                          {room.summary}
                        </p>
                      </motion.div>
                    </div>

                    {/* Bottom Price & Check */}
                    <div
                      className={`relative z-10 pt-5 border-t flex items-end justify-between gap-4 ${
                        isSelected ? 'border-[#D4B062]/35' : 'border-[#E5D9C6]'
                      }`}
                    >
                      <div>
                        <p
                          className={`text-[11px] ${
                            isSelected ? 'text-[#E7CFA0]/85' : 'text-[#735C5C]'
                          }`}
                        >
                          للفرد الواحد
                        </p>
                        <p
                          className={`font-extrabold whitespace-nowrap mt-0.5 ${
                            isSelected
                              ? 'text-3xl xl:text-4xl text-gold-liquid'
                              : 'text-xl text-[#5C090D]'
                          }`}
                        >
                          <AnimatedDZD value={room.price} triggerInView />
                        </p>
                      </div>

                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all ${
                          isSelected
                            ? 'bg-[#D4B062] text-[#2A0305] shadow-[0_0_20px_rgba(212,176,98,0.65)]'
                            : 'border border-[#D3C4AE] text-transparent'
                        }`}
                        aria-hidden="true"
                      >
                        <Check className="w-4 h-4" />
                      </span>
                    </div>
                  </button>
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>

        {/* Mobile / Tablet Kinetic 3D Flip-Expand Cards */}
        <div className="lg:hidden space-y-3.5 perspective-1200">
          {ROOM_OPTIONS.map((room, idx) => {
            const isSelected = room.id === selectedRoomId;
            return (
              <motion.button
                key={room.id}
                type="button"
                layout
                onClick={() => onSelectRoom(room.id, false)}
                aria-pressed={isSelected}
                initial={{
                  opacity: 0,
                  x: idx % 2 === 0 ? 52 : -52,
                  rotateY: idx % 2 === 0 ? 18 : -18,
                }}
                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                animate={{
                  scale: isSelected ? 1.02 : 0.99,
                  rotateX: isSelected ? 0 : 0,
                }}
                whileTap={{ scale: 0.97, rotateX: 4 }}
                transition={{
                  opacity: { duration: 0.34, delay: idx * 0.04 },
                  x: { duration: 0.44, delay: idx * 0.04, ease: CINEMA_EASE },
                  rotateY: { duration: 0.44, delay: idx * 0.04, ease: CINEMA_EASE },
                  layout: { duration: 0.3, ease: CINEMA_EASE },
                }}
                className={`relative w-full text-right rounded-2xl p-5 border transition-colors cursor-pointer overflow-hidden ${
                  isSelected
                    ? 'gold-border-beam card-glint bg-gradient-to-br from-[#4A070C] via-[#310306] to-[#1F0204] text-[#FDFBF8] shadow-[0_20px_48px_rgba(52,4,7,0.4)]'
                    : 'bg-[#FDFBF8] border-[#E5D9C6] text-[#211111]'
                }`}
              >
                <div className="relative z-10 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        isSelected ? 'text-[#E7CFA0]' : 'text-[#760C11]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <div>
                      <p className="font-display text-2xl font-bold leading-none">
                        {room.name}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1.5">
                        {Array.from({ length: room.capacity }).map((_, dotIdx) => (
                          <span
                            key={dotIdx}
                            className={`w-2 h-2 rounded-full ${
                              isSelected ? 'bg-[#E7CFA0]' : 'bg-[#760C11]/70'
                            }`}
                          />
                        ))}
                        <span
                          className={`text-[11px] mr-1 ${
                            isSelected ? 'text-[#FAF6F0]/80' : 'text-[#735C5C]'
                          }`}
                        >
                          {room.occupancyLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p
                    className={`text-xl font-extrabold tabular-nums shrink-0 ${
                      isSelected ? 'text-gold-liquid' : 'text-[#5C090D]'
                    }`}
                  >
                    <AnimatedDZD value={room.price} triggerInView />
                  </p>
                </div>

                {isSelected && (
                  <motion.div
                    initial={{ opacity: 0, clipPath: 'inset(0% 0% 100% 0%)' }}
                    animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
                    transition={{ duration: 0.42, ease: CINEMA_EASE }}
                    className="relative z-10 mt-4 pt-3 border-t border-[#D4B062]/30 flex items-center justify-between gap-3"
                  >
                    <p className="text-xs leading-relaxed text-[#FAF6F0]/88">
                      {room.summary}
                    </p>
                    <span className="w-7 h-7 rounded-full bg-[#D4B062] text-[#2A0305] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </motion.div>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Gliding Golden Active Indicator Bar */}
        <div className="hidden lg:grid grid-cols-4 gap-3.5 mt-4 px-2">
          {ROOM_OPTIONS.map((room) => (
            <div key={room.id} className="h-[3px] relative">
              {room.id === selectedRoomId && (
                <motion.div
                  layoutId="roomIndexBar"
                  transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                  className="absolute inset-0 bg-gradient-to-l from-[#D4B062] via-[#760C11] to-[#D4B062] rounded-full shadow-[0_0_12px_rgba(212,176,98,0.8)]"
                />
              )}
            </div>
          ))}
        </div>

        {/* Child Pricing Band */}
        <motion.div
          initial={{ opacity: 0, rotateX: 25, y: 30 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.72, ease: CINEMA_EASE }}
          onPointerMove={handleSpotlightMove}
          className="spotlight-card mt-10 rounded-2xl bg-[#FDFBF8] border border-[#E5D9C6] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md"
        >
          <div className="relative z-10 flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-[#3A0508] border border-[#D4B062]/65 text-[#E7CFA0] flex items-center justify-center shrink-0">
              <Baby className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display text-xl sm:text-2xl font-bold">
                أسعار الأطفال الخاصة
              </h3>
              <p className="text-sm text-[#4A3535] mt-1">
                تُحتسب تلقائياً داخل الحاسبة حسب عمر كل طفل بدقة كاملة.
              </p>
            </div>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 shrink-0">
            <div className="sm:border-l sm:border-[#E5D9C6] sm:pl-8">
              <p className="text-xs sm:text-sm text-[#735C5C]">{CHILD_PRICING.infant.label}</p>
              <p className="text-xl sm:text-2xl font-extrabold text-[#5C090D] mt-0.5">
                <AnimatedDZD value={CHILD_PRICING.infant.price} triggerInView />
              </p>
            </div>
            <div>
              <p className="text-xs sm:text-sm text-[#735C5C]">{CHILD_PRICING.child.label}</p>
              <p className="text-xl sm:text-2xl font-extrabold text-[#5C090D] mt-0.5">
                <AnimatedDZD value={CHILD_PRICING.child.price} triggerInView />
              </p>
            </div>
          </div>
        </motion.div>

        <div className="mt-9 text-center">
          <motion.button
            type="button"
            data-cursor="احجز"
            onClick={() => onSelectRoom(selectedRoomId, true)}
            whileHover={{ y: -3, scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            className="btn-sheen inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-md bg-gradient-to-l from-[#5C090D] to-[#340407] text-[#FDFBF8] text-sm sm:text-base font-bold transition-colors shadow-xl cursor-pointer"
          >
            <span className="relative z-10">تابع إلى حاسبة الحجز التفاعلية</span>
            <ArrowLeft className="w-4 h-4 relative z-10" />
          </motion.button>
        </div>
      </div>
    </section>
  );
}
