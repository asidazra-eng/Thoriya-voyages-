import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Menu, MessageCircle, X } from 'lucide-react';
import { AGENCY_INFO, buildWhatsAppUrl } from '../data/umrahData';
import { CINEMA_EASE } from './MotionPrimitives';

const NAV_LINKS = [
  { href: '#journey', id: 'journey', label: 'الرحلة' },
  { href: '#hotels', id: 'hotels', label: 'الفنادق' },
  { href: '#rooms', id: 'rooms', label: 'الأسعار' },
  { href: '#installment', id: 'installment', label: 'التقسيط' },
  { href: '#booking', id: 'booking', label: 'الحجز' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('journey');

  useEffect(() => {
    let ticking = false;
    const update = () => {
      const next = window.scrollY > 48;
      setScrolled((prev) => (prev === next ? prev : next));
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy active section tracking across the entire journey
  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -50% 0px', threshold: [0.1, 0.25, 0.5] }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  // Lock body scroll when full-screen mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const directWa = buildWhatsAppUrl(
    'السلام عليكم ورحمة الله وبركاته، أرغب في الاستفسار عن عروض العمرة مع وكالة ثريا ترافل فرع تيارت.'
  );

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-colors duration-300 ${
          scrolled || mobileOpen
            ? 'bg-[#210204]/96 sm:backdrop-blur-md border-b border-[#D4B062]/25 shadow-[0_6px_22px_rgba(0,0,0,0.42)]'
            : 'bg-gradient-to-b from-[#170103]/85 via-[#170103]/35 to-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-16 md:h-20 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Exact official agency logo + single-line wordmark */}
          <a
            href="#top"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B062] rounded-sm"
            aria-label="Thoriya Voyages - العودة للأعلى"
          >
            <span className="h-9 sm:h-10 aspect-[1070/897] rounded-md overflow-hidden border border-[#D4B062]/45 group-hover:border-[#E7CFA0] bg-[#6A0202] shrink-0 block transition-all duration-300 group-hover:scale-105">
              <img
                src={AGENCY_INFO.logoSrc}
                alt="شعار وكالة Thoriya Voyages"
                className="w-full h-full object-contain object-center"
                referrerPolicy="no-referrer"
              />
            </span>
            <span
              dir="ltr"
              className="text-sm sm:text-base font-semibold tracking-wider text-[#FAF6F0] group-hover:text-[#E7CFA0] transition-colors whitespace-nowrap shrink-0"
            >
              {AGENCY_INFO.brandLatin}
            </span>
          </a>

          {/* Zone 2: Clean single-line links with sliding golden active indicator */}
          <nav
            aria-label="التنقل الرئيسي"
            className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium text-[#E7CFA0]/85"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B062] rounded-sm ${
                    isActive ? 'text-[#FDFBF8] font-semibold' : 'hover:text-[#FDFBF8]'
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="navActiveUnderline"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      className="absolute bottom-0 inset-x-0 h-[1.5px] bg-gradient-to-l from-[#E7CFA0] via-[#D4B062] to-[#946D23]"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Single magnetic primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <motion.a
              href="#booking"
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.97 }}
              className="btn-sheen hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-bold text-[#2A0305] bg-[#D4B062] hover:bg-[#E7CFA0] rounded-md transition-colors shadow-md whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF6F0]"
            >
              <span className="relative z-10">اطلب حجزك</span>
            </motion.a>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#D4B062]/40 bg-[#2A0305]/60 text-[#FAF6F0] hover:bg-[#5C090D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4B062]"
              aria-label={mobileOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Luxury Full-Screen Curtain Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="قائمة التنقل"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.95 }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)', opacity: 0.95 }}
            transition={{ duration: 0.34, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 md:hidden bg-[#240204] islamic-lattice pt-24 pb-8 px-6 flex flex-col justify-between overflow-y-auto"
          >
            <div className="space-y-1">
              {NAV_LINKS.map((link, idx) => {
                const isActive = activeId === link.id;
                return (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.14 + idx * 0.06,
                      ease: CINEMA_EASE,
                    }}
                    className={`py-4 border-b border-[#D4B062]/15 flex items-center justify-between font-display text-3xl font-bold transition-colors ${
                      isActive ? 'text-[#E7CFA0]' : 'text-[#FDFBF8] hover:text-[#E7CFA0]'
                    }`}
                  >
                    <span>
                      <span className="text-sm font-ui font-normal text-[#D4B062]/70 ml-3 tabular-nums">
                        0{idx + 1}
                      </span>
                      {link.label}
                    </span>
                    <ArrowLeft className="w-5 h-5 text-[#D4B062]" />
                  </motion.a>
                );
              })}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.42, ease: CINEMA_EASE }}
              className="pt-8 space-y-3"
            >
              <a
                href="#booking"
                onClick={() => setMobileOpen(false)}
                className="btn-sheen w-full inline-flex items-center justify-center gap-2 py-4 rounded-md bg-[#D4B062] text-[#2A0305] text-base font-extrabold shadow-lg"
              >
                <span className="relative z-10">ابدأ تكوين رحلتك</span>
                <ArrowLeft className="w-4 h-4 relative z-10" />
              </a>
              <a
                href={directWa}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-md border border-[#D4B062]/45 text-[#FAF6F0] text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366]" />
                <span dir="ltr">{AGENCY_INFO.whatsappDisplay}</span>
              </a>
              <p className="text-center text-xs text-[#E7CFA0]/65 pt-1">
                {AGENCY_INFO.brandArabic}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
