import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowLeft, Handshake, MessageCircle, ShieldCheck, WalletCards } from 'lucide-react';
import { AGENCY_INFO, buildInstallmentInquiryUrl } from '../data/umrahData';
import {
  AnimatedDZD,
  CINEMA_EASE,
  KineticWords,
  SacredAtmosphere,
  Tilt3DCard,
} from './MotionPrimitives';

const INSTALLMENT_STEPS = [
  {
    number: '01',
    icon: WalletCards,
    title: 'اختر باقتك واحسب المبلغ',
    description: 'حدّد موعد الرحلة ونوع الغرفة وعدد المسافرين لمعرفة السعر الرسمي الإجمالي.',
  },
  {
    number: '02',
    icon: Handshake,
    title: 'تواصل معنا لتنظيم الدفع',
    description: 'راسل فرع تيارت عبر واتساب أو الهاتف للاتفاق على آلية التقسيط المتاحة.',
  },
  {
    number: '03',
    icon: ShieldCheck,
    title: 'نفس السعر دون أي تغيير',
    description: 'تبقى الأسعار الرسمية المعلنة ثابتة تماماً دون أي زيادة.',
  },
];

export default function InstallmentSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 95%', 'end 15%'],
  });

  // Dramatic scroll-scrubbed golden price bar fracturing WIDE apart & tilting!
  const seg0X = useTransform(scrollYProgress, [0.1, 0.55], [0, 56]);
  const seg1X = useTransform(scrollYProgress, [0.1, 0.55], [0, 18]);
  const seg2X = useTransform(scrollYProgress, [0.1, 0.55], [0, -18]);
  const seg3X = useTransform(scrollYProgress, [0.1, 0.55], [0, -56]);
  const seg0R = useTransform(scrollYProgress, [0.1, 0.55], [0, 8]);
  const seg1R = useTransform(scrollYProgress, [0.1, 0.55], [0, -5]);
  const seg2R = useTransform(scrollYProgress, [0.1, 0.55], [0, 5]);
  const seg3R = useTransform(scrollYProgress, [0.1, 0.55], [0, -8]);
  const segYUp = useTransform(scrollYProgress, [0.1, 0.55], [0, -14]);
  const segYDown = useTransform(scrollYProgress, [0.1, 0.55], [0, 14]);
  const segXs = [seg0X, seg1X, seg2X, seg3X];
  const segRs = [seg0R, seg1R, seg2R, seg3R];

  // Monumental opposite-side converging motto (dramatic even on 390px phone!)
  const lineRightX = useTransform(scrollYProgress, [0.08, 0.48], [160, 0]);
  const lineLeftX = useTransform(scrollYProgress, [0.08, 0.48], [-160, 0]);
  const lineRightSkew = useTransform(scrollYProgress, [0.08, 0.48], [-14, 0]);
  const lineLeftSkew = useTransform(scrollYProgress, [0.08, 0.48], [14, 0]);
  const lineOpacity = useTransform(scrollYProgress, [0.06, 0.36], [0.1, 1]);

  // Counter-rotating celestial geometric star compasses tied directly to scroll!
  const compassOuterRotate = useTransform(scrollYProgress, [0, 1], [-80, 190]);
  const compassInnerRotate = useTransform(scrollYProgress, [0, 1], [120, -150]);
  const priceScale = useTransform(scrollYProgress, [0.05, 0.42], [0.78, 1.06]);

  const inquiryUrl = buildInstallmentInquiryUrl();

  return (
    <section
      id="installment"
      ref={sectionRef}
      className="relative bg-[#260204] islamic-lattice text-[#FDFBF8] py-24 sm:py-32 overflow-hidden"
    >
      {/* Ambient floating golden dust & light sweep */}
      <SacredAtmosphere showRay density="high" />

      {/* Counter-rotating scroll-driven golden geometric compass emblems */}
      <motion.svg
        style={{ rotate: compassOuterRotate }}
        viewBox="0 0 500 500"
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92vw] max-w-[740px] aspect-square pointer-events-none opacity-25 will-change-transform"
        fill="none"
      >
        <circle cx="250" cy="250" r="228" stroke="#E7CFA0" strokeWidth="1.2" strokeDasharray="8 12" />
        <rect x="92" y="92" width="316" height="316" stroke="#D4B062" strokeWidth="1.1" />
      </motion.svg>
      <motion.svg
        style={{ rotate: compassInnerRotate }}
        viewBox="0 0 500 500"
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[74vw] max-w-[560px] aspect-square pointer-events-none opacity-25 will-change-transform"
        fill="none"
      >
        <rect
          x="105"
          y="105"
          width="290"
          height="290"
          stroke="#FFF3CF"
          strokeWidth="1"
          transform="rotate(45 250 250)"
        />
        <circle cx="250" cy="250" r="145" stroke="#D4B062" strokeWidth="1" strokeDasharray="4 8" />
      </motion.svg>

      <div className="gold-hairline h-[1.5px] w-full absolute top-0 inset-x-0" aria-hidden="true" />
      <div className="gold-hairline h-[1.5px] w-full absolute bottom-0 inset-x-0" aria-hidden="true" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 text-center">
        <p className="text-sm font-bold text-[#E7CFA0] mb-3 tracking-wide">
          تسهيلات الدفع · {AGENCY_INFO.brandArabic}
        </p>

        <h2
          className="font-display font-bold leading-tight [text-wrap:balance]"
          style={{ fontSize: 'clamp(2.35rem, 5vw, 4.25rem)' }}
        >
          <KineticWords text="إمكانية التقسيط الميسّر" />
        </h2>

        {/* Scroll-Scaling Official Fixed Starting Price + Fracturing Golden Bar */}
        <div className="mt-12 sm:mt-14 max-w-3xl mx-auto space-y-8">
          <motion.div style={{ scale: priceScale }} className="space-y-2 will-change-transform">
            <p className="text-xs sm:text-sm text-[#FAF6F0]/80">
              السعر الرسمي الثابت للغرفة الرباعية (دون أي زيادة)
            </p>
            <p className="font-display text-5xl sm:text-7xl font-bold text-gold-liquid text-shadow-gold">
              <AnimatedDZD value={239000} triggerInView />
            </p>
          </motion.div>

          {/* Physical Scroll-Scrubbed Bar that fractures & rotates wide apart as you scroll */}
          <div className="px-6 sm:px-12 py-6">
            <div className="flex items-center justify-center gap-0">
              {[0, 1, 2, 3].map((idx) => (
                <motion.span
                  key={idx}
                  style={{
                    x: segXs[idx],
                    rotate: segRs[idx],
                    y: idx % 2 === 0 ? segYUp : segYDown,
                  }}
                  className={`h-6 sm:h-7 flex-1 max-w-[130px] bg-gradient-to-b from-[#FFF3CF] via-[#D4B062] to-[#946D23] shadow-[0_12px_30px_rgba(212,176,98,0.42)] border border-[#FFF3CF]/40 will-change-transform ${
                    idx === 0
                      ? 'rounded-r-lg'
                      : idx === 3
                      ? 'rounded-l-lg'
                      : 'rounded-sm'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="mt-7 text-xs sm:text-sm text-[#E7CFA0]/85 font-semibold">
              نفس المبلغ الإجمالي... يُنظَّم مباشرةً مع الوكالة بالطريقة التي تريحكم
            </p>
          </div>

          {/* Monumental Opposite-Side Converging Motto Typography */}
          <div className="overflow-hidden py-3 space-y-2">
            <motion.p
              style={{ x: lineRightX, skewX: lineRightSkew, opacity: lineOpacity }}
              className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-[#FDFBF8] will-change-transform"
            >
              «نحن لا نغيّر السعر،
            </motion.p>
            <motion.p
              style={{ x: lineLeftX, skewX: lineLeftSkew, opacity: lineOpacity }}
              className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-gold-liquid will-change-transform"
            >
              بل نسهّل عليكم طريقة الدفع فقط.»
            </motion.p>
          </div>
        </div>

        {/* 3D Tilt Process Cards entering from alternating angles */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-5 text-right perspective-1200">
          {INSTALLMENT_STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{
                  opacity: 0,
                  y: 44,
                  rotateY: idx === 0 ? 28 : idx === 2 ? -28 : 0,
                  rotateX: idx === 1 ? 30 : 0,
                }}
                whileInView={{ opacity: 1, y: 0, rotateY: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.48, delay: idx * 0.06, ease: CINEMA_EASE }}
              >
                <Tilt3DCard intensity={10} glint className="h-full rounded-2xl">
                  <div className="h-full rounded-2xl bg-[#1A0203]/88 border border-[#D4B062]/40 hover:border-[#FFF3CF]/80 p-6 transition-colors shadow-[0_14px_34px_rgba(0,0,0,0.42)]">
                    <div className="flex items-center justify-between mb-4">
                      <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#5C090D] to-[#2A0305] border border-[#D4B062]/60 text-[#E7CFA0] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="text-sm font-extrabold text-[#E7CFA0]/80 tabular-nums">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-[#FDFBF8]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#FAF6F0]/82">
                      {step.description}
                    </p>
                  </div>
                </Tilt3DCard>
              </motion.div>
            );
          })}
        </div>

        {/* Clear CTAs */}
        <div className="mt-12 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
          <motion.a
            href={inquiryUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="واتساب"
            whileHover={{ y: -3, scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            className="btn-sheen inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-md bg-gradient-to-l from-[#F3DFB4] via-[#D4B062] to-[#B98F3A] text-[#2A0305] text-base font-extrabold shadow-[0_14px_38px_rgba(212,176,98,0.35)] transition-colors whitespace-nowrap"
          >
            <MessageCircle className="w-5 h-5 shrink-0 relative z-10" />
            <span className="relative z-10">استفسر عن التقسيط عبر واتساب</span>
          </motion.a>
          <a
            href="#booking"
            data-cursor="احسب"
            className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-md border border-[#D4B062]/50 hover:bg-[#5C090D] text-[#FAF6F0] text-sm font-semibold transition-colors whitespace-nowrap"
          >
            <span>ابدأ حجزك الآن</span>
            <ArrowLeft className="w-4 h-4 shrink-0" />
          </a>
        </div>
      </div>
    </section>
  );
}
