import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowUp, Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { AGENCY_INFO, buildWhatsAppUrl } from '../data/umrahData';
import {
  CINEMA_EASE,
  KineticWords,
  SacredAtmosphere,
} from './MotionPrimitives';

const FINALE_IMAGE = '/src/assets/images/makkah_spiritual_detail_1797633276893.jpg';

interface CinematicFinaleProps {
  onOpenAdmin?: () => void;
}

export default function CinematicFinale({ onOpenAdmin }: CinematicFinaleProps) {
  const finaleRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: finaleRef,
    offset: ['start 92%', 'center 52%'],
  });

  // Two-panel velvet-burgundy curtains parting WIDE OPEN on BOTH MOBILE & DESKTOP!
  const curtainRightX = useTransform(scrollYProgress, [0, 0.92], ['0%', '104%']);
  const curtainLeftX = useTransform(scrollYProgress, [0, 0.92], ['0%', '-104%']);
  const seamOpacity = useTransform(scrollYProgress, [0, 0.25, 0.85], [1, 1, 0]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.14, 1]);
  const ringCW = useTransform(scrollYProgress, [0, 1], [-45, 160]);
  const ringCCW = useTransform(scrollYProgress, [0, 1], [45, -135]);
  const logoScale = useTransform(scrollYProgress, [0.15, 0.85], [0.72, 1.05]);

  const directWa = buildWhatsAppUrl(
    'السلام عليكم ورحمة الله وبركاته، أرغب في الاستفسار أو الحجز في رحلة العمرة مع وكالة ثريا ترافل فرع تيارت.'
  );

  return (
    <footer
      ref={finaleRef}
      className="relative bg-[#1B0203] text-[#FAF6F0] overflow-hidden"
    >
      {/* Part 1: Grand Parting Velvet-Curtain Kaaba Farewell Scene (MOBILE + DESKTOP!) */}
      <div className="relative min-h-[88svh] w-full flex items-center justify-center overflow-hidden">
        <motion.img
          style={{ scale: bgScale }}
          src={FINALE_IMAGE}
          alt="إطلالة مهيبة على الكعبة المشرفة بين أروقة المسجد الحرام المضاءة بالفوانيس"
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center z-0 will-change-transform"
          referrerPolicy="no-referrer"
        />

        {/* Subtle warm twilight scrim */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[1] bg-gradient-to-b from-[#230204]/68 via-[#230204]/54 to-[#1B0203]"
        />

        {/* Living rising golden embers & sweeping cathedral light beam */}
        <SacredAtmosphere showRay density="high" className="z-[2]" />

        {/* Left & Right parting velvet-burgundy curtains — VISIBLE ON MOBILE & DESKTOP! */}
        <motion.div
          aria-hidden="true"
          style={{ x: curtainRightX }}
          className="absolute inset-y-0 right-0 w-[51%] z-[4] bg-gradient-to-l from-[#1C0203] via-[#2B0305] to-[#3B0508] islamic-lattice border-l-2 border-[#E7CFA0]/75 shadow-[-20px_0_50px_rgba(0,0,0,0.65)] pointer-events-none will-change-transform"
        />
        <motion.div
          aria-hidden="true"
          style={{ x: curtainLeftX }}
          className="absolute inset-y-0 left-0 w-[51%] z-[4] bg-gradient-to-r from-[#1C0203] via-[#2B0305] to-[#3B0508] islamic-lattice border-r-2 border-[#E7CFA0]/75 shadow-[20px_0_50px_rgba(0,0,0,0.65)] pointer-events-none will-change-transform"
        />

        {/* Glowing vertical seam right before curtains part */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: seamOpacity }}
          className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[3px] z-[5] bg-gradient-to-b from-transparent via-[#FFF3CF] to-transparent shadow-[0_0_24px_6px_rgba(231,207,160,0.9)] pointer-events-none"
        />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-10 py-24 text-center flex flex-col items-center gap-7">
          {/* Official Unaltered Logo Seal with 3 Counter-Rotating Celestial SVG Orbital Rings */}
          <motion.div
            style={{ scale: logoScale }}
            className="relative w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center will-change-transform"
          >
            {/* Zero-blur pure GPU radial-gradient halo */}
            <div
              aria-hidden="true"
              className="animate-pulse-aura absolute inset-2 rounded-full pointer-events-none"
              style={{
                background:
                  'radial-gradient(circle, rgba(212,176,98,0.38) 0%, rgba(212,176,98,0.12) 48%, transparent 72%)',
              }}
            />
            <motion.svg
              style={{ rotate: ringCW }}
              viewBox="0 0 240 240"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full will-change-transform"
              fill="none"
            >
              <circle
                cx="120"
                cy="120"
                r="112"
                stroke="#FFF3CF"
                strokeWidth="1.4"
                strokeDasharray="8 10"
                opacity="0.82"
              />
              <circle cx="120" cy="8" r="4" fill="#FFF3CF" />
              <circle cx="120" cy="232" r="4" fill="#FFF3CF" />
            </motion.svg>
            <motion.svg
              style={{ rotate: ringCCW }}
              viewBox="0 0 200 200"
              aria-hidden="true"
              className="absolute inset-4 w-[calc(100%-2rem)] h-[calc(100%-2rem)] will-change-transform"
              fill="none"
            >
              <rect
                x="34"
                y="34"
                width="132"
                height="132"
                stroke="#E7CFA0"
                strokeWidth="1.2"
                opacity="0.7"
                transform="rotate(45 100 100)"
              />
              <rect
                x="34"
                y="34"
                width="132"
                height="132"
                stroke="#D4B062"
                strokeWidth="1"
                opacity="0.5"
              />
            </motion.svg>

            <motion.div
              initial={{ opacity: 0, scale: 0.82 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.85, ease: CINEMA_EASE }}
              className="relative w-28 sm:w-32 aspect-[1070/897] rounded-xl overflow-hidden border-2 border-[#E7CFA0]/85 shadow-[0_24px_64px_rgba(0,0,0,0.75)] bg-[#6A0202]"
            >
              <img
                src={AGENCY_INFO.logoSrc}
                alt="الشعار الرسمي لوكالة Thoriya Voyages فرع تيارت"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-contain object-center"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </motion.div>

          <p className="text-sm font-bold text-[#E7CFA0] tracking-wide">
            {AGENCY_INFO.brandArabic} · {AGENCY_INFO.brandAltArabic}
          </p>

          <h2
            className="font-display font-bold leading-[1.3] text-[#FDFBF8] [text-wrap:balance] text-shadow-hero"
            style={{ fontSize: 'clamp(2.15rem, 5vw, 4rem)' }}
          >
            <KineticWords text="نسأل الله أن يكتب لكم خطوةً قريبة نحو بيته الحرام" />
          </h2>

          <p className="max-w-xl text-base sm:text-lg text-[#FAF6F0]/90 leading-relaxed">
            «{AGENCY_INFO.installmentQuote}» — فريقنا في فرع تيارت رهن إشارتكم لمرافقتكم في
            كل خطوة حتى انطلاقكم المبارك.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2 w-full sm:w-auto">
            <motion.a
              href={directWa}
              target="_blank"
              rel="noopener noreferrer"
              data-cursor="واتساب"
              whileHover={{ y: -3, scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="btn-sheen inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-md bg-[#25D366] hover:bg-[#1EBE5D] text-[#0A2614] text-base font-extrabold shadow-[0_14px_32px_rgba(37,211,102,0.3)] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-5 h-5 shrink-0 relative z-10" />
              <span className="relative z-10">تواصل معنا عبر WhatsApp</span>
            </motion.a>
            <motion.a
              href="#booking"
              data-cursor="الحجز"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.96 }}
              className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-md bg-[#2A0305]/92 hover:bg-[#43060A] border border-[#E7CFA0]/55 text-[#FDFBF8] text-base font-semibold transition-colors whitespace-nowrap sm:backdrop-blur-sm"
            >
              <span>العودة إلى حاسبة الحجز</span>
            </motion.a>
          </div>
        </div>
      </div>

      {/* Part 2: Quiet Agency Contact Ledger */}
      <div className="relative z-10 bg-[#1B0203] border-t border-[#D4B062]/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#D4B062]/15">
            <div className="md:col-span-4 space-y-3">
              <p dir="ltr" className="text-right text-lg font-bold tracking-wider text-[#E7CFA0]">
                {AGENCY_INFO.brandLatin} · Tiaret
              </p>
              <p className="text-sm text-[#FAF6F0]/75 leading-relaxed">
                {AGENCY_INFO.brandArabic} — تنظيم رحلات العمرة بمرافقة وإقامة مريحة في المدينة
                المنورة ومكة المكرمة مع إمكانية التقسيط.
              </p>
              <p className="text-xs text-[#E7CFA0]/80 pt-1" dir="ltr">
                WhatsApp: {AGENCY_INFO.whatsappDisplay}
              </p>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-sm font-bold text-[#E7CFA0] flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <span>أرقام الهاتف</span>
              </h3>
              <ul className="space-y-2 text-sm">
                {AGENCY_INFO.phones.map((item) => (
                  <li key={item.display} className="flex items-center justify-between gap-3">
                    <a
                      href={item.href}
                      dir="ltr"
                      className="font-semibold text-[#FDFBF8] hover:text-[#E7CFA0] transition-colors tabular-nums"
                    >
                      {item.display}
                    </a>
                    <span className="text-xs text-[#FAF6F0]/55">{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h3 className="text-sm font-bold text-[#E7CFA0] flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>العنوان والبريد الإلكتروني</span>
              </h3>
              <div className="space-y-2.5 text-sm text-[#FAF6F0]/80 leading-relaxed">
                <p>
                  <span className="block text-xs text-[#E7CFA0]/80">فرع تيارت</span>
                  {AGENCY_INFO.branchAddress}
                </p>
                <p>
                  <span className="block text-xs text-[#E7CFA0]/80">المقر الرئيسي</span>
                  {AGENCY_INFO.headquarters}
                </p>
                <a
                  href={`mailto:${AGENCY_INFO.email}`}
                  className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#FDFBF8] hover:text-[#E7CFA0] transition-colors break-all pt-1"
                >
                  <Mail className="w-4 h-4 text-[#D4B062] shrink-0" />
                  <span dir="ltr">{AGENCY_INFO.email}</span>
                </a>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF6F0]/60">
            <p>
              © {new Date().getFullYear()} {AGENCY_INFO.brandArabic} ({AGENCY_INFO.brandLatin}).
              جميع الحقوق محفوظة.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-5">
              {onOpenAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="inline-flex items-center gap-1.5 text-[#FAF6F0]/55 hover:text-[#E7CFA0] transition-colors cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>بوابة الوكالة — خاص بالإدارة</span>
                </button>
              )}
              <a
                href="#top"
                className="inline-flex items-center gap-2 text-[#E7CFA0]/85 hover:text-[#FDFBF8] transition-colors"
              >
                <span>العودة إلى بداية الرحلة</span>
                <ArrowUp className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
