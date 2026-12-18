import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Baby,
  BedDouble,
  CalendarDays,
  Check,
  ClipboardCheck,
  Copy,
  FileText,
  Info,
  Loader2,
  Lock,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  UploadCloud,
  User,
  Users,
  WalletCards,
} from 'lucide-react';
import {
  AGENCY_INFO,
  BOOKING_STATUS_META,
  BookingStatus,
  CHILD_PRICING,
  ChildTraveler,
  DEPARTURE_DATES,
  ROOM_OPTIONS,
  RoomOption,
  buildBookingWhatsAppMessage,
  buildWhatsAppUrl,
  formatChildAge,
  formatDZD,
} from '../data/umrahData';
import {
  AnimatedDZD,
  CINEMA_EASE,
  KineticWords,
  SacredAtmosphere,
  handleSpotlightMove,
} from './MotionPrimitives';

interface BookingWizardProps {
  selectedRoomId: RoomOption['id'];
  onSelectRoom: (id: RoomOption['id']) => void;
}

interface UploadedPassportMeta {
  mimeType: string;
  ext: string;
  sizeBytes: number;
  uploadedAt: string;
  originalLabel: string;
}

const STEPS = [
  { id: 0, label: 'التاريخ', icon: CalendarDays },
  { id: 1, label: 'الغرفة', icon: BedDouble },
  { id: 2, label: 'المسافرون', icon: Users },
  { id: 3, label: 'التكلفة', icon: WalletCards },
  { id: 4, label: 'البيانات', icon: User },
  { id: 5, label: 'المراجعة', icon: ClipboardCheck },
  { id: 6, label: 'جواز السفر', icon: ShieldCheck },
  { id: 7, label: 'الإرسال', icon: Send },
];

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'application/pdf']);
const MAX_BYTES = 10 * 1024 * 1024;

export default function BookingWizard({
  selectedRoomId,
  onSelectRoom,
}: BookingWizardProps) {
  const [step, setStep] = useState<number>(0);
  const [dateId, setDateId] = useState<string>(DEPARTURE_DATES[1].id);
  const [adults, setAdults] = useState<number>(2);
  const [children, setChildren] = useState<ChildTraveler[]>([]);
  const [fullName, setFullName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [wantsInstallment, setWantsInstallment] = useState<boolean>(true);
  const [errors, setErrors] = useState<{ fullName?: string; phone?: string }>({});

  // Server booking record state
  const [creatingBooking, setCreatingBooking] = useState<boolean>(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingRef, setBookingRef] = useState<string | null>(null);
  const [uploadToken, setUploadToken] = useState<string | null>(null);
  const [bookingStatus, setBookingStatus] = useState<BookingStatus>('new');
  const [serverTotal, setServerTotal] = useState<number | null>(null);
  const [createdSignature, setCreatedSignature] = useState<string | null>(null);

  // Passport selection & upload state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadingPassport, setUploadingPassport] = useState<boolean>(false);
  const [passportError, setPassportError] = useState<string | null>(null);
  const [uploadedPassport, setUploadedPassport] = useState<UploadedPassportMeta | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [submittedNotice, setSubmittedNotice] = useState<boolean>(false);

  const selectedRoom =
    ROOM_OPTIONS.find((r) => r.id === selectedRoomId) ?? ROOM_OPTIONS[0];
  const selectedDate =
    DEPARTURE_DATES.find((d) => d.id === dateId) ?? DEPARTURE_DATES[0];

  const pricing = useMemo(() => {
    const infantCount = children.filter((c) => c.bracket === 'infant').length;
    const childCount = children.filter((c) => c.bracket === 'child').length;
    const adultsSubtotal = adults * selectedRoom.price;
    const infantsSubtotal = infantCount * CHILD_PRICING.infant.price;
    const childrenSubtotal = childCount * CHILD_PRICING.child.price;
    const totalPrice = adultsSubtotal + infantsSubtotal + childrenSubtotal;
    return {
      infantCount,
      childCount,
      adultsSubtotal,
      infantsSubtotal,
      childrenSubtotal,
      totalPrice,
      totalTravelers: adults + children.length,
    };
  }, [adults, children, selectedRoom.price]);

  const currentSignature = useMemo(
    () =>
      JSON.stringify({
        dateId,
        roomId: selectedRoomId,
        adults,
        children: children.map((c) => ({ bracket: c.bracket, age: c.age })),
        fullName: fullName.trim(),
        phone: phone.trim(),
        wantsInstallment,
      }),
    [adults, children, dateId, fullName, phone, selectedRoomId, wantsInstallment]
  );

  const isDirtyAfterCreate = Boolean(
    bookingRef && createdSignature && currentSignature !== createdSignature
  );

  const effectiveTotal = isDirtyAfterCreate
    ? pricing.totalPrice
    : serverTotal ?? pricing.totalPrice;

  // Create & revoke local image preview safely
  useEffect(() => {
    if (!selectedFile || !selectedFile.type.startsWith('image/')) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const messageText = useMemo(
    () =>
      buildBookingWhatsAppMessage({
        bookingRef: bookingRef ?? undefined,
        statusLabel: BOOKING_STATUS_META[bookingStatus].label,
        passportUploaded: Boolean(uploadedPassport),
        fullName: fullName || 'غير مدخل بعد',
        phone: phone || 'غير مدخل بعد',
        dateLabel: selectedDate.label,
        roomName: selectedRoom.name,
        roomPrice: selectedRoom.price,
        adults,
        children,
        wantsInstallment,
        totalPrice: effectiveTotal,
      }),
    [
      adults,
      bookingRef,
      bookingStatus,
      children,
      effectiveTotal,
      fullName,
      phone,
      selectedDate.label,
      selectedRoom.name,
      selectedRoom.price,
      uploadedPassport,
      wantsInstallment,
    ]
  );

  const whatsappUrl = useMemo(() => buildWhatsAppUrl(messageText), [messageText]);

  const isPhoneValid = (value: string) => {
    const cleaned = value.replace(/[\s\-()]/g, '');
    return /^(?:\+?213|0)[5-7]\d{8}$/.test(cleaned) || /^\+?\d{9,15}$/.test(cleaned);
  };

  const validateContactFields = () => {
    const nextErrors: { fullName?: string; phone?: string } = {};
    if (fullName.trim().length < 3) {
      nextErrors.fullName = 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).';
    }
    if (!isPhoneValid(phone)) {
      nextErrors.phone = 'يرجى إدخال رقم هاتف صحيح (مثال: 0559 88 08 40).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  // Submit booking record to the server so passport attaches to a real reference ID
  const createBookingOnServer = async (): Promise<boolean> => {
    setBookingError(null);
    setCreatingBooking(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          dateId,
          roomId: selectedRoomId,
          adults,
          children: children.map((c) => ({ bracket: c.bracket, age: c.age })),
          wantsInstallment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingError(data.error || 'تعذّر تسجيل الطلب. يرجى المحاولة مرة أخرى.');
        return false;
      }
      setBookingRef(data.ref);
      setUploadToken(data.uploadToken);
      setBookingStatus(data.status || 'new');
      setServerTotal(data.totalPrice);
      setCreatedSignature(currentSignature);
      setUploadedPassport(null);
      setSelectedFile(null);
      setUploadProgress(0);
      setPassportError(null);
      return true;
    } catch {
      setBookingError('تعذّر الاتصال بالسيرفر لتسجيل الطلب.');
      return false;
    } finally {
      setCreatingBooking(false);
    }
  };

  const handleNext = async () => {
    if (step === 4 && !validateContactFields()) return;
    if (step === 5) {
      if (!validateContactFields()) {
        setStep(4);
        return;
      }
      if (!bookingRef || isDirtyAfterCreate) {
        const ok = await createBookingOnServer();
        if (!ok) return;
      }
      setStep(6);
      return;
    }
    if (step < STEPS.length - 1) setStep((s) => s + 1);
  };

  const handleJumpStep = (target: number) => {
    if (target > 5 && (!bookingRef || isDirtyAfterCreate)) return;
    if (target >= 5 && !validateContactFields()) {
      setStep(4);
      return;
    }
    setStep(target);
  };

  const addChild = (bracket: 'infant' | 'child') => {
    if (children.length >= 10) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setChildren((prev) => [
      ...prev,
      { id, bracket, age: bracket === 'infant' ? 0 : 6 },
    ]);
  };

  const updateChildAge = (id: string, age: number) => {
    setChildren((prev) =>
      prev.map((child) => (child.id === id ? { ...child, age } : child))
    );
  };

  const updateChildBracket = (id: string, bracket: 'infant' | 'child') => {
    setChildren((prev) =>
      prev.map((child) =>
        child.id === id
          ? { ...child, bracket, age: bracket === 'infant' ? 0 : 6 }
          : child
      )
    );
  };

  const removeChild = (id: string) => {
    setChildren((prev) => prev.filter((child) => child.id !== id));
  };

  // Passport file selection with client-side pre-validation (server also verifies magic bytes)
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPassportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.has(file.type)) {
      setPassportError('يرجى اختيار ملف بصيغة JPG أو PNG أو PDF فقط.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setPassportError('حجم الملف يتجاوز 10 ميجابايت. يرجى اختيار نسخة أصغر وأوضح.');
      return;
    }
    setSelectedFile(file);
  };

  const handleUploadPassport = () => {
    if (!selectedFile || !bookingRef || !uploadToken) return;
    setPassportError(null);
    setUploadingPassport(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('passport', selectedFile);

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `/api/bookings/${encodeURIComponent(bookingRef)}/passport`);
    xhr.setRequestHeader('X-Upload-Token', uploadToken);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        setUploadProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };

    xhr.onload = () => {
      setUploadingPassport(false);
      try {
        const res = JSON.parse(xhr.responseText || '{}');
        if (xhr.status >= 200 && xhr.status < 300 && res.uploaded) {
          setUploadProgress(100);
          setUploadedPassport(res.passport);
          setBookingStatus(res.status || 'under_review');
          setSelectedFile(null);
        } else {
          setPassportError(res.error || 'تعذّر رفع نسخة الجواز. يرجى المحاولة مرة أخرى.');
        }
      } catch {
        setPassportError('حدث خطأ غير متوقع أثناء استلام الملف.');
      }
    };

    xhr.onerror = () => {
      setUploadingPassport(false);
      setPassportError('تعذّر الاتصال بالسيرفر أثناء رفع الملف.');
    };

    xhr.send(formData);
  };

  const handleDeleteUploadedPassport = async () => {
    if (!bookingRef || !uploadToken) return;
    setPassportError(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(bookingRef)}/passport`, {
        method: 'DELETE',
        headers: { 'X-Upload-Token': uploadToken },
      });
      const data = await res.json();
      if (!res.ok) {
        setPassportError(data.error || 'تعذّر حذف الملف.');
        return;
      }
      setUploadedPassport(null);
      setBookingStatus(data.status || 'new');
      setUploadProgress(0);
    } catch {
      setPassportError('تعذّر الاتصال بالسيرفر لحذف الملف.');
    }
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const handleStartFresh = () => {
    setBookingRef(null);
    setUploadToken(null);
    setServerTotal(null);
    setCreatedSignature(null);
    setBookingStatus('new');
    setUploadedPassport(null);
    setSelectedFile(null);
    setUploadProgress(0);
    setPassportError(null);
    setBookingError(null);
    setSubmittedNotice(false);
    setStep(0);
  };

  const progressPercent = (step / (STEPS.length - 1)) * 100;

  return (
    <section
      id="booking"
      className="relative bg-[#FAF6F0] text-[#211111] py-20 sm:py-28 overflow-x-clip"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Heading */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
          <p className="text-sm font-semibold text-[#760C11] mb-2">
            رحلة الحجز المتكاملة · 8 مراحل تفاعلية آمنة
          </p>
          <h2
            className="font-display font-bold leading-tight [text-wrap:balance]"
            style={{ fontSize: 'clamp(2.1rem, 4.2vw, 3.35rem)' }}
          >
            <KineticWords text="كوّن طلب عمرتك وأرفق جواز سفرك بأمان" />
          </h2>
        </div>

        {/* Wizard Card Shell */}
        <div className="rounded-2xl bg-[#FDFBF8] border border-[#DFD2BE] shadow-[0_28px_72px_rgba(33,17,17,0.12)] overflow-hidden">
          {/* Header & Progress Bar */}
          <div className="relative overflow-hidden bg-[#3B0508] islamic-lattice text-[#FDFBF8] px-4 sm:px-8 pt-6 pb-5 border-b border-[#D4B062]/35">
            <SacredAtmosphere showRay density="low" className="opacity-65" />
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-xs font-semibold text-[#E7CFA0]/90">
                  المرحلة {step + 1} من {STEPS.length}
                  {bookingRef && (
                    <span className="mr-2 text-[#FDFBF8]/80 tabular-nums">
                      · {bookingRef}
                    </span>
                  )}
                </p>
                <p className="font-display text-xl sm:text-2xl font-bold text-[#FDFBF8]">
                  {STEPS[step].label}
                </p>
              </div>

              <div className="text-left rounded-lg bg-[#260204]/85 border border-[#D4B062]/45 px-4 py-2">
                <p className="text-[11px] text-[#E7CFA0]/85">التكلفة المحسوبة الآن</p>
                <p className="text-lg sm:text-2xl font-extrabold text-[#E7CFA0] tabular-nums">
                  <AnimatedDZD value={effectiveTotal} />
                </p>
              </div>
            </div>

            {/* 8-Step Animated Progress Rail */}
            <div className="relative overflow-x-auto pb-1">
              <div className="min-w-[420px] relative">
                <div
                  className="absolute top-4 inset-x-4 h-[2px] bg-[#D4B062]/20"
                  aria-hidden="true"
                >
                  <motion.div
                    initial={false}
                    animate={{ scaleX: progressPercent / 100 }}
                    transition={{ duration: 0.55, ease: CINEMA_EASE }}
                    style={{ transformOrigin: '100% 50%' }}
                    className="h-full w-full bg-gradient-to-l from-[#E7CFA0] via-[#D4B062] to-[#946D23]"
                  />
                </div>

                <ol className="relative z-10 grid grid-cols-8 gap-1">
                  {STEPS.map((s) => {
                    const Icon = s.icon;
                    const active = s.id === step;
                    const done = s.id < step;
                    const locked = s.id > 5 && (!bookingRef || isDirtyAfterCreate);
                    return (
                      <li key={s.id} className="flex flex-col items-center text-center">
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => handleJumpStep(s.id)}
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-all duration-300 ${
                            active
                              ? 'bg-[#D4B062] border-[#E7CFA0] text-[#2A0305] scale-110 shadow-[0_0_18px_rgba(212,176,98,0.65)]'
                              : done
                              ? 'bg-[#5C090D] border-[#D4B062] text-[#E7CFA0] cursor-pointer'
                              : locked
                              ? 'bg-[#260204]/70 border-[#D4B062]/15 text-[#FAF6F0]/35 cursor-not-allowed'
                              : 'bg-[#260204] border-[#D4B062]/30 text-[#FAF6F0]/55 hover:border-[#D4B062]/65 cursor-pointer'
                          }`}
                          aria-label={s.label}
                          aria-current={active ? 'step' : undefined}
                        >
                          {done ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
                        </button>
                        <span
                          className={`mt-1.5 text-[10px] font-semibold hidden md:block whitespace-nowrap ${
                            active ? 'text-[#E7CFA0]' : done ? 'text-[#FAF6F0]/90' : 'text-[#FAF6F0]/45'
                          }`}
                        >
                          {s.label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>

          {/* 8 DISTINCT STEP TRANSITIONS */}
          <div className="p-5 sm:p-10 min-h-[410px] flex flex-col justify-between overflow-hidden perspective-1000">
            <AnimatePresence mode="wait">
              {/* STEP 0: Departure Date — Bottom Horizon Wipe */}
              {step === 0 && (
                <motion.div
                  key="w-step-0"
                  initial={{ clipPath: 'inset(0% 100% 0% 0%)', scale: 0.96, opacity: 0.2 }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1, opacity: 1 }}
                  exit={{ clipPath: 'inset(0% 0% 0% 100%)', scale: 0.96, opacity: 0.2 }}
                  transition={{ duration: 0.34, ease: [0.76, 0, 0.24, 1] }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold">
                      1. اختر تاريخ السفر
                    </h3>
                    <p className="text-sm sm:text-base text-[#4A3535] mt-1">
                      تتضمن كلتا الرحلتين 03 ليالٍ بالمدينة المنورة و11 ليلة بمكة المكرمة.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {DEPARTURE_DATES.map((d) => {
                      const active = d.id === dateId;
                      return (
                        <motion.button
                          key={d.id}
                          type="button"
                          whileHover={{ y: -4 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => setDateId(d.id)}
                          onPointerMove={handleSpotlightMove}
                          className={`spotlight-card text-right rounded-xl p-6 border transition-all cursor-pointer ${
                            active
                              ? 'gold-border-beam bg-[#43060A] text-[#FDFBF8] shadow-xl'
                              : 'bg-[#FAF6F0] border-[#DFD2BE] text-[#211111] hover:border-[#B98F3A]'
                          }`}
                        >
                          <div className="relative z-10 flex items-center justify-between mb-4">
                            <span className={`text-xs font-semibold ${active ? 'text-[#E7CFA0]' : 'text-[#760C11]'}`}>
                              {d.note}
                            </span>
                            <span className={`w-6 h-6 rounded-full flex items-center justify-center border ${active ? 'bg-[#D4B062] border-[#D4B062] text-[#2A0305]' : 'border-[#D3C4AE] text-transparent'}`}>
                              <Check className="w-3.5 h-3.5" />
                            </span>
                          </div>
                          <p className="relative z-10 font-display text-3xl font-bold tabular-nums">{d.label}</p>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* STEP 1: Room Selection — 3D Perspective Flip Deck */}
              {step === 1 && (
                <motion.div
                  key="w-step-1"
                  initial={{ rotateY: 62, scale: 0.86, opacity: 0 }}
                  animate={{ rotateY: 0, scale: 1, opacity: 1 }}
                  exit={{ rotateY: -62, scale: 0.86, opacity: 0 }}
                  transition={{ duration: 0.36, ease: CINEMA_EASE }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold">
                      2. اختر نوع الغرفة
                    </h3>
                    <p className="text-sm text-[#4A3535] mt-1">الأسعار للبالغ الواحد.</p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {ROOM_OPTIONS.map((room, i) => {
                      const active = room.id === selectedRoomId;
                      return (
                        <motion.button
                          key={room.id}
                          type="button"
                          initial={{ rotateX: 28, opacity: 0 }}
                          animate={{ rotateX: 0, opacity: 1 }}
                          transition={{ delay: i * 0.06, duration: 0.4 }}
                          onClick={() => onSelectRoom(room.id)}
                          className={`spotlight-card text-right rounded-xl p-5 border flex items-center justify-between gap-4 cursor-pointer transition-all ${
                            active
                              ? 'gold-border-beam bg-[#43060A] text-[#FDFBF8] shadow-xl'
                              : 'bg-[#FAF6F0] border-[#DFD2BE] text-[#211111] hover:border-[#B98F3A]'
                          }`}
                        >
                          <div className="relative z-10 space-y-1">
                            <p className={`text-xs font-semibold ${active ? 'text-[#E7CFA0]' : 'text-[#735C5C]'}`}>
                              {room.occupancyLabel}
                            </p>
                            <p className="font-display text-2xl font-bold">{room.name}</p>
                          </div>
                          <p className={`relative z-10 text-xl font-extrabold tabular-nums shrink-0 ${active ? 'text-[#E7CFA0]' : 'text-[#5C090D]'}`}>
                            {formatDZD(room.price)}
                          </p>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {/* STEP 2: Travelers & Children — Opposite Dual Split Glide */}
              {step === 2 && (
                <motion.div
                  key="w-step-2"
                  initial={{ x: 80, skewX: -6, opacity: 0 }}
                  animate={{ x: 0, skewX: 0, opacity: 1 }}
                  exit={{ x: -80, skewX: 6, opacity: 0 }}
                  transition={{ duration: 0.32, ease: CINEMA_EASE }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold">
                      3. عدد البالغين والأطفال وأعمارهم
                    </h3>
                    <p className="text-sm text-[#4A3535] mt-1">
                      أقل من سنتين: {formatDZD(CHILD_PRICING.infant.price)} · من 2 إلى 11.99 سنة: {formatDZD(CHILD_PRICING.child.price)}
                    </p>
                  </div>

                  <motion.div
                    initial={{ x: 56, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.48, ease: CINEMA_EASE }}
                    className="rounded-xl bg-[#FAF6F0] border border-[#E5D9C6] p-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-base font-bold">عدد البالغين</p>
                      <p className="text-xs text-[#735C5C] tabular-nums">
                        {formatDZD(selectedRoom.price)} لكل بالغ ({selectedRoom.name})
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-3 bg-[#FDFBF8] border border-[#DFD2BE] rounded-lg p-1.5">
                      <button
                        type="button"
                        onClick={() => setAdults((p) => Math.max(1, p - 1))}
                        disabled={adults <= 1}
                        aria-label="تقليل عدد البالغين"
                        className="w-10 h-10 rounded-md bg-[#F2EBE0] flex items-center justify-center hover:bg-[#43060A] hover:text-[#FDFBF8] disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center text-xl font-extrabold tabular-nums">
                        {adults}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAdults((p) => Math.min(20, p + 1))}
                        disabled={adults >= 20}
                        aria-label="زيادة عدد البالغين"
                        className="w-10 h-10 rounded-md bg-[#F2EBE0] flex items-center justify-center hover:bg-[#43060A] hover:text-[#FDFBF8] disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ x: -56, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.48, delay: 0.08, ease: CINEMA_EASE }}
                    className="space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Baby className="w-5 h-5 text-[#760C11]" />
                        <p className="text-base font-bold">الأطفال ({children.length})</p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => addChild('infant')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md bg-[#F2EBE0] hover:bg-[#43060A] hover:text-[#FDFBF8] border border-[#D4B062]/50 text-xs font-bold cursor-pointer transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>رضيع (&lt; سنتين)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => addChild('child')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-md bg-[#F2EBE0] hover:bg-[#43060A] hover:text-[#FDFBF8] border border-[#D4B062]/50 text-xs font-bold cursor-pointer transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>طفل (2–11.99 سنة)</span>
                        </button>
                      </div>
                    </div>

                    {children.length === 0 ? (
                      <p className="text-sm text-[#735C5C] bg-[#FAF6F0] border border-dashed border-[#D3C4AE] rounded-lg px-4 py-4">
                        لا يوجد أطفال مضافون حالياً.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {children.map((child, idx) => (
                          <div
                            key={child.id}
                            className="rounded-lg bg-[#FAF6F0] border border-[#E5D9C6] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold ml-1">طفل {idx + 1}:</span>
                              <select
                                value={child.bracket}
                                onChange={(e) =>
                                  updateChildBracket(child.id, e.target.value as 'infant' | 'child')
                                }
                                className="text-xs font-semibold rounded-md bg-[#FDFBF8] border border-[#D3C4AE] px-2.5 py-2"
                              >
                                <option value="infant">
                                  أقل من سنتين ({formatDZD(CHILD_PRICING.infant.price)})
                                </option>
                                <option value="child">
                                  2–11.99 سنة ({formatDZD(CHILD_PRICING.child.price)})
                                </option>
                              </select>
                              <select
                                value={child.age}
                                onChange={(e) => updateChildAge(child.id, Number(e.target.value))}
                                className="text-xs font-semibold rounded-md bg-[#FDFBF8] border border-[#D3C4AE] px-2.5 py-2"
                              >
                                {child.bracket === 'infant' ? (
                                  <>
                                    <option value={0}>أقل من سنة</option>
                                    <option value={1}>سنة واحدة</option>
                                  </>
                                ) : (
                                  Array.from({ length: 10 }, (_, i) => i + 2).map((age) => (
                                    <option key={age} value={age}>
                                      {age} سنوات
                                    </option>
                                  ))
                                )}
                              </select>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeChild(child.id)}
                              className="self-end sm:self-center inline-flex items-center gap-1 text-xs font-semibold text-[#760C11] hover:text-[#43060A] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>حذف</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </motion.div>
              )}

              {/* STEP 3: Live Cost Breakdown — Expanding Golden Bars */}
              {step === 3 && (
                <motion.div
                  key="w-step-3"
                  initial={{ scale: 0.8, rotateX: 28, opacity: 0 }}
                  animate={{ scale: 1, rotateX: 0, opacity: 1 }}
                  exit={{ scale: 1.08, rotateX: -20, opacity: 0 }}
                  transition={{ duration: 0.34, ease: CINEMA_EASE }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold">
                      4. معاينة التكلفة الإجمالية مباشرة
                    </h3>
                    <p className="text-sm text-[#4A3535] mt-1">
                      {AGENCY_INFO.installmentQuote}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#340407] islamic-lattice text-[#FDFBF8] p-6 sm:p-8 space-y-5 border border-[#D4B062]/45">
                    <div className="space-y-3.5 text-sm">
                      <div className="space-y-1.5">
                        <div className="flex justify-between gap-3">
                          <span className="tabular-nums">
                            البالغون ({adults} × {formatDZD(selectedRoom.price)})
                          </span>
                          <span className="font-bold text-[#E7CFA0]">
                            <AnimatedDZD value={pricing.adultsSubtotal} />
                          </span>
                        </div>
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: pricing.adultsSubtotal / Math.max(1, pricing.totalPrice) }}
                          transition={{ duration: 0.7, ease: CINEMA_EASE }}
                          style={{ transformOrigin: '100% 50%' }}
                          className="h-2 rounded-full bg-gradient-to-l from-[#E7CFA0] to-[#946D23]"
                        />
                      </div>

                      {pricing.infantCount > 0 && (
                        <div className="space-y-1.5">
                          <div className="flex justify-between gap-3">
                            <span className="tabular-nums">
                              رضّع أقل من سنتين ({pricing.infantCount} × {formatDZD(CHILD_PRICING.infant.price)})
                            </span>
                            <span className="font-bold text-[#E7CFA0]">
                              <AnimatedDZD value={pricing.infantsSubtotal} />
                            </span>
                          </div>
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: pricing.infantsSubtotal / Math.max(1, pricing.totalPrice) }}
                            transition={{ duration: 0.7, delay: 0.1, ease: CINEMA_EASE }}
                            style={{ transformOrigin: '100% 50%' }}
                            className="h-2 rounded-full bg-[#D4B062]/80"
                          />
                        </div>
                      )}

                      {pricing.childCount > 0 && (
                        <div className="space-y-1.5">
                          <div className="flex justify-between gap-3">
                            <span className="tabular-nums">
                              أطفال 2–11.99 سنة ({pricing.childCount} × {formatDZD(CHILD_PRICING.child.price)})
                            </span>
                            <span className="font-bold text-[#E7CFA0]">
                              <AnimatedDZD value={pricing.childrenSubtotal} />
                            </span>
                          </div>
                          <motion.div
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: pricing.childrenSubtotal / Math.max(1, pricing.totalPrice) }}
                            transition={{ duration: 0.7, delay: 0.16, ease: CINEMA_EASE }}
                            style={{ transformOrigin: '100% 50%' }}
                            className="h-2 rounded-full bg-[#E7CFA0]/75"
                          />
                        </div>
                      )}
                    </div>

                    <div className="pt-5 border-t border-[#D4B062]/30 flex flex-wrap items-baseline justify-between gap-4">
                      <span className="text-sm font-semibold text-[#E7CFA0]">
                        الإجمالي المحسوب ({pricing.totalTravelers} مسافرين)
                      </span>
                      <span className="text-3xl sm:text-5xl font-extrabold text-[#E7CFA0]">
                        <AnimatedDZD value={pricing.totalPrice} />
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 4: Personal Info — Top Shutter Drop */}
              {step === 4 && (
                <motion.div
                  key="w-step-4"
                  initial={{ clipPath: 'inset(0% 0% 100% 0%)', y: -24, opacity: 0.25 }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', y: 0, opacity: 1 }}
                  exit={{ clipPath: 'inset(100% 0% 0% 0%)', y: 24, opacity: 0.2 }}
                  transition={{ duration: 0.34, ease: [0.76, 0, 0.24, 1] }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold">
                      5. المعلومات الشخصية وتفضيل الدفع
                    </h3>
                    <p className="text-sm text-[#4A3535] mt-1">
                      تُستخدم هذه البيانات لإنشاء رقم طلب خاص بك وربطه بنسخة جواز سفرك بأمان.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="wiz-name" className="flex items-center gap-1.5 text-sm font-semibold mb-2">
                        <User className="w-4 h-4 text-[#760C11]" />
                        <span>الاسم الكامل</span>
                      </label>
                      <input
                        id="wiz-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) setErrors((p) => ({ ...p, fullName: undefined }));
                        }}
                        placeholder="مثال: محمد بن علي"
                        className={`w-full rounded-md bg-[#FAF6F0] border px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#760C11] ${
                          errors.fullName ? 'border-red-700' : 'border-[#D3C4AE]'
                        }`}
                      />
                      {errors.fullName && (
                        <p className="mt-1.5 text-xs font-semibold text-red-800">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="wiz-phone" className="flex items-center gap-1.5 text-sm font-semibold mb-2">
                        <Phone className="w-4 h-4 text-[#760C11]" />
                        <span>رقم الهاتف</span>
                      </label>
                      <input
                        id="wiz-phone"
                        type="tel"
                        dir="ltr"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                        }}
                        placeholder="0559 88 08 40"
                        className={`w-full text-right rounded-md bg-[#FAF6F0] border px-4 py-3 text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-[#760C11] ${
                          errors.phone ? 'border-red-700' : 'border-[#D3C4AE]'
                        }`}
                      />
                      {errors.phone && (
                        <p className="mt-1.5 text-xs font-semibold text-red-800">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <label className="flex items-start gap-3 p-4 rounded-xl bg-[#F2EBE0] border border-[#D4B062]/45 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={wantsInstallment}
                      onChange={(e) => setWantsInstallment(e.target.checked)}
                      className="mt-1 w-4 h-4 accent-[#5C090D] shrink-0"
                    />
                    <span className="space-y-0.5 block">
                      <span className="flex items-center gap-1.5 text-sm font-bold text-[#43060A]">
                        <WalletCards className="w-4 h-4 text-[#946D23]" />
                        أرغب بالاستفسار عن نظام التقسيط مع الوكالة
                      </span>
                      <span className="block text-xs text-[#4A3535]">{AGENCY_INFO.installmentQuote}</span>
                    </span>
                  </label>
                </motion.div>
              )}

              {/* STEP 5: Review Summary — Diagonal Curtain Reveal */}
              {step === 5 && (
                <motion.div
                  key="w-step-5"
                  initial={{ clipPath: 'polygon(0 0, 0 0, 20% 100%, 0 100%)', scale: 0.94, opacity: 0.2 }}
                  animate={{ clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', scale: 1, opacity: 1 }}
                  exit={{ clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 80% 100%)', opacity: 0 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold">
                      6. مراجعة ملخص الطلب قبل إرسال الجواز
                    </h3>
                    <p className="text-sm text-[#4A3535] mt-1">
                      عند المتابعة، سيُسجَّل طلبك المبدئي برقم مرجعي خاص لتتمكن من إرفاق نسخة جواز سفرك بأمان.
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#FAF6F0] border border-[#E5D9C6] p-6 space-y-3 text-sm">
                    <div className="flex justify-between gap-3 border-b border-[#E5D9C6] pb-2.5">
                      <span className="text-[#735C5C]">الاسم الكامل</span>
                      <span className="font-bold">{fullName}</span>
                    </div>
                    <div className="flex justify-between gap-3 border-b border-[#E5D9C6] pb-2.5">
                      <span className="text-[#735C5C]">رقم الهاتف</span>
                      <span dir="ltr" className="font-bold tabular-nums">{phone}</span>
                    </div>
                    <div className="flex justify-between gap-3 border-b border-[#E5D9C6] pb-2.5">
                      <span className="text-[#735C5C]">تاريخ الرحلة</span>
                      <span className="font-bold tabular-nums">{selectedDate.label}</span>
                    </div>
                    <div className="flex justify-between gap-3 border-b border-[#E5D9C6] pb-2.5">
                      <span className="text-[#735C5C]">نوع الغرفة</span>
                      <span className="font-bold">{selectedRoom.name}</span>
                    </div>
                    <div className="flex justify-between gap-3 border-b border-[#E5D9C6] pb-2.5">
                      <span className="text-[#735C5C]">المسافرون</span>
                      <span className="font-bold tabular-nums">
                        {adults} بالغين · {children.length} أطفال
                      </span>
                    </div>
                    {children.length > 0 && (
                      <div className="flex justify-between gap-3 border-b border-[#E5D9C6] pb-2.5">
                        <span className="text-[#735C5C]">أعمار الأطفال</span>
                        <span className="font-semibold">
                          {children.map((c) => formatChildAge(c)).join(' · ')}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between gap-3 pt-1 text-base">
                      <span className="font-bold text-[#5C090D]">الإجمالي الرسمي</span>
                      <span className="font-extrabold text-[#5C090D] text-xl tabular-nums">
                        {formatDZD(pricing.totalPrice)}
                      </span>
                    </div>
                  </div>

                  {isDirtyAfterCreate && (
                    <p className="rounded-lg bg-[#FDF5E3] border border-[#D4B062]/65 px-4 py-3 text-xs sm:text-sm font-semibold text-[#5C090D]">
                      قمت بتعديل تفاصيل الرحلة بعد إنشاء الرقم ({bookingRef}). عند المتابعة
                      سيتم إصدار طلب محدّث بسعر رسمي مطابق لتعديلاتك
                      {uploadedPassport ? '، وسيلزم إعادة إرفاق نسخة الجواز على الرقم الجديد.' : '.'}
                    </p>
                  )}

                  {bookingError && (
                    <p className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-red-900">
                      {bookingError}
                    </p>
                  )}
                </motion.div>
              )}

              {/* STEP 6: Secure Passport Upload — Circular Golden Iris Burst */}
              {step === 6 && (
                <motion.div
                  key="w-step-6"
                  initial={{ clipPath: 'circle(0% at 50% 45%)', scale: 0.92, opacity: 0.35 }}
                  animate={{ clipPath: 'circle(150% at 50% 45%)', scale: 1, opacity: 1 }}
                  exit={{ clipPath: 'circle(0% at 50% 45%)', opacity: 0 }}
                  transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 text-xs font-bold text-[#5C090D]">
                      <Lock className="w-4 h-4 text-[#946D23]" />
                      <span>الطلب رقم {bookingRef} · قناة رفع خاصة ومشفّرة</span>
                    </div>
                    <h3 className="font-display text-3xl sm:text-4xl font-bold text-[#211111]">
                      الخطوة الأخيرة نحو رحلتك
                    </h3>
                    <p className="text-sm sm:text-base text-[#4A3535] leading-relaxed">
                      أرسل نسخة واضحة من جواز سفرك حتى يتمكن فريق الوكالة من مراجعة بياناتك
                      واستكمال إجراءات تأكيد طلبك.
                    </p>
                  </div>

                  {/* Hidden real file input supporting phone camera/gallery & PDF */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,application/pdf,.jpg,.jpeg,.png,.pdf"
                    onChange={handleFileChange}
                    className="hidden"
                  />

                  {/* Uploaded Confirmation State */}
                  {uploadedPassport ? (
                    <div className="rounded-xl bg-[#EEF8F2] border border-[#25A25A]/45 p-5 sm:p-6 space-y-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                          <span className="w-11 h-11 rounded-full bg-[#25A25A] text-white flex items-center justify-center shrink-0">
                            <Check className="w-6 h-6" />
                          </span>
                          <div>
                            <p className="font-bold text-[#0F4D2A] text-base">
                              تم استلام نسخة جواز السفر وتخزينها بأمان
                            </p>
                            <p className="text-xs text-[#2E5E42] mt-1">
                              {uploadedPassport.originalLabel} ·{' '}
                              {uploadedPassport.ext.toUpperCase()} ·{' '}
                              {(uploadedPassport.sizeBytes / 1024).toFixed(0)} KB
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-4 py-2 rounded-md bg-white border border-[#25A25A]/40 text-xs font-bold text-[#0F4D2A] hover:bg-[#E3F5EB] cursor-pointer"
                        >
                          تغيير الملف
                        </button>
                        <button
                          type="button"
                          onClick={handleDeleteUploadedPassport}
                          className="px-4 py-2 rounded-md bg-white border border-red-300 text-xs font-bold text-red-800 hover:bg-red-50 cursor-pointer"
                        >
                          حذف الملف
                        </button>
                      </div>
                    </div>
                  ) : null}

                  {/* File Picker / Preview Area (shown when no uploaded file OR user chose a replacement) */}
                  {(!uploadedPassport || selectedFile) && (
                    <div className="space-y-4">
                      {!selectedFile ? (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full rounded-2xl border-2 border-dashed border-[#B98F3A]/65 bg-[#FAF6F0] hover:bg-[#F2EBE0] p-8 sm:p-10 text-center transition-colors cursor-pointer group"
                        >
                          <div className="w-14 h-14 mx-auto rounded-full bg-[#43060A] text-[#E7CFA0] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                            <UploadCloud className="w-7 h-7" />
                          </div>
                          <p className="font-bold text-base sm:text-lg text-[#211111]">
                            اضغط لاختيار صورة جواز السفر أو ملف PDF من هاتفك
                          </p>
                          <p className="text-xs sm:text-sm text-[#735C5C] mt-1.5">
                            الصيغ المقبولة: JPG · PNG · PDF (الحد الأقصى 10 ميجابايت)
                          </p>
                        </button>
                      ) : (
                        <div className="rounded-xl bg-[#FAF6F0] border border-[#D4B062]/60 p-5 space-y-4">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                            {previewUrl ? (
                              <img
                                src={previewUrl}
                                alt="معاينة نسخة جواز السفر قبل الإرسال"
                                className="w-28 h-20 rounded-lg object-cover border border-[#D4B062]/45 shrink-0"
                              />
                            ) : (
                              <div className="w-20 h-20 rounded-lg bg-[#43060A] text-[#E7CFA0] flex items-center justify-center shrink-0">
                                <FileText className="w-8 h-8" />
                              </div>
                            )}

                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-sm truncate">{selectedFile.name}</p>
                              <p className="text-xs text-[#735C5C] mt-0.5 tabular-nums">
                                {(selectedFile.size / 1024).toFixed(0)} KB · جاهز للرفع الآمن
                              </p>

                              {uploadingPassport && (
                                <div className="mt-3 space-y-1">
                                  <div className="h-2 rounded-full bg-[#E5D9C6] overflow-hidden">
                                    <div
                                      style={{ width: `${uploadProgress}%` }}
                                      className="h-full bg-[#5C090D] transition-all duration-150"
                                    />
                                  </div>
                                  <p className="text-[11px] font-semibold text-[#5C090D] tabular-nums">
                                    جاري التشفير والرفع الآمن... {uploadProgress}%
                                  </p>
                                </div>
                              )}
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                disabled={uploadingPassport}
                                onClick={() => fileInputRef.current?.click()}
                                className="px-3.5 py-2 rounded-md border border-[#D3C4AE] text-xs font-semibold hover:bg-[#F2EBE0] cursor-pointer disabled:opacity-50"
                              >
                                تغيير
                              </button>
                              <button
                                type="button"
                                disabled={uploadingPassport}
                                onClick={() => setSelectedFile(null)}
                                className="px-3.5 py-2 rounded-md border border-red-300 text-xs font-semibold text-red-800 hover:bg-red-50 cursor-pointer disabled:opacity-50"
                              >
                                حذف
                              </button>
                            </div>
                          </div>

                          <motion.button
                            type="button"
                            disabled={uploadingPassport}
                            onClick={handleUploadPassport}
                            whileTap={{ scale: 0.985 }}
                            className="btn-sheen w-full inline-flex items-center justify-center gap-2 py-3.5 rounded-md bg-[#43060A] hover:bg-[#5C090D] text-[#FDFBF8] text-sm font-bold cursor-pointer disabled:opacity-60"
                          >
                            {uploadingPassport ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <ShieldCheck className="w-4 h-4 relative z-10" />
                            )}
                            <span className="relative z-10">
                              {uploadingPassport
                                ? 'جاري رفع الوثيقة...'
                                : 'رفع نسخة الجواز وحفظها بأمان'}
                            </span>
                          </motion.button>
                        </div>
                      )}
                    </div>
                  )}

                  {passportError && (
                    <p className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm font-semibold text-red-900">
                      {passportError}
                    </p>
                  )}

                  {/* Privacy & Retention Notice */}
                  <div className="rounded-xl bg-[#F2EBE0] border border-[#D4B062]/35 p-4 flex items-start gap-3 text-xs leading-relaxed text-[#4A3535]">
                    <ShieldCheck className="w-5 h-5 text-[#760C11] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-bold text-[#211111]">إشعار الخصوصية وحماية وثيقة جواز السفر</p>
                      <p>
                        تُجمع نسخة الجواز حصراً لمراجعة بيانات المسافر واستكمال إجراءات طلب
                        العمرة. تُحفظ الوثيقة مشفّرة داخل تخزين خاص لا يظهر للعامة ولا يُدرج أبداً
                        في رسائل واتساب، ويقتصر الاطلاع عليها على صاحب الوكالة المخوّل مع
                        إمكانية حذفها نهائياً وفق سياسة الاحتفاظ بالوثائق.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* STEP 7: Final Confirmation & WhatsApp (zero passport file/link!) */}
              {step === 7 && (
                <motion.div
                  key="w-step-7"
                  initial={{ rotateX: -36, scale: 0.78, y: 40, opacity: 0 }}
                  animate={{ rotateX: 0, scale: 1, y: 0, opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.42, ease: CINEMA_EASE }}
                  className="space-y-6"
                >
                  <div className="gold-border-beam card-glint rounded-xl bg-[#340407] islamic-lattice text-[#FDFBF8] p-6 sm:p-8 shadow-xl space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#D4B062]/25">
                      <div>
                        <p className="text-xs font-semibold text-[#E7CFA0]">
                          تم تسجيل طلبك المبدئي بنجاح
                        </p>
                        <h3 className="font-display text-3xl font-bold mt-1 tabular-nums">
                          {bookingRef}
                        </h3>
                        <p className="text-xs text-[#FAF6F0]/80 mt-1">
                          الحالة الحالية: <strong>{BOOKING_STATUS_META[bookingStatus].label}</strong>
                          {' · '}
                          الجواز: {uploadedPassport ? 'تم استلامه بأمان' : 'لم يُرفق بعد'}
                        </p>
                      </div>
                      <div className="w-16 sm:w-20 aspect-[1070/897] rounded-lg overflow-hidden border border-[#D4B062]/55 bg-[#6A0202] shrink-0">
                        <img
                          src={AGENCY_INFO.logoSrc}
                          alt="Thoriya Voyages"
                          className="w-full h-full object-contain object-center"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm">
                      <div className="flex justify-between gap-2 border-b border-[#D4B062]/15 pb-2">
                        <dt className="text-[#FAF6F0]/70">الاسم</dt>
                        <dd className="font-bold">{fullName}</dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-[#D4B062]/15 pb-2">
                        <dt className="text-[#FAF6F0]/70">الهاتف</dt>
                        <dd dir="ltr" className="font-bold tabular-nums">{phone}</dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-[#D4B062]/15 pb-2">
                        <dt className="text-[#FAF6F0]/70">تاريخ السفر</dt>
                        <dd className="font-bold tabular-nums">{selectedDate.label}</dd>
                      </div>
                      <div className="flex justify-between gap-2 border-b border-[#D4B062]/15 pb-2">
                        <dt className="text-[#FAF6F0]/70">نوع الغرفة</dt>
                        <dd className="font-bold">{selectedRoom.name}</dd>
                      </div>
                    </dl>

                    <div className="pt-3 border-t border-[#D4B062]/30 flex flex-wrap items-baseline justify-between gap-4">
                      <span className="text-sm font-semibold text-[#E7CFA0]">
                        الإجمالي المحسوب (قيد التأكيد النهائي)
                      </span>
                      <span className="text-3xl sm:text-4xl font-extrabold text-[#E7CFA0] tabular-nums">
                        {formatDZD(effectiveTotal)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <motion.a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setSubmittedNotice(true)}
                      whileHover={{ y: -2, scale: 1.01 }}
                      whileTap={{ scale: 0.985 }}
                      className="btn-sheen w-full inline-flex items-center justify-center gap-2.5 py-4 px-6 rounded-md bg-[#25D366] hover:bg-[#1EBE5D] text-[#0A2614] text-base font-extrabold shadow-xl"
                    >
                      <MessageCircle className="w-5 h-5 shrink-0 relative z-10" />
                      <span className="relative z-10">إرسال إشعار الطلب عبر WhatsApp</span>
                    </motion.a>

                    <button
                      type="button"
                      onClick={handleCopyMessage}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-md border border-[#DFD2BE] hover:bg-[#F2EBE0] text-[#43060A] text-sm font-semibold cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-[#760C11]" />
                          <span>تم نسخ رسالة الطلب بنجاح</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-[#760C11]" />
                          <span>نسخ رسالة الطلب يدوياً</span>
                        </>
                      )}
                    </button>

                    {submittedNotice && (
                      <p className="rounded-md bg-[#F2EBE0] border border-[#D4B062]/50 p-3 text-xs leading-relaxed text-[#43060A]">
                        تم تجهيز رسالتك متضمنةً رقم الطلب ({bookingRef}) دون إدراج صورة الجواز أو
                        رابطه حمايةً لخصوصيتك.
                      </p>
                    )}

                    <div className="flex items-start gap-2.5 text-xs text-[#735C5C] pt-1">
                      <Info className="w-4 h-4 text-[#946D23] shrink-0 mt-0.5" />
                      <p>
                        لا يتم تأكيد الحجز تلقائياً عند إرسال الجواز؛ يتولى صاحب الوكالة مراجعة
                        الوثيقة وتأكيد الطلب نهائياً عبر الهاتف أو واتساب.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Footer */}
            <div className="mt-8 pt-6 border-t border-[#E5D9C6] flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0 || creatingBooking}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#DFD2BE] hover:bg-[#F2EBE0] text-sm font-semibold disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
                <span>الخطوة السابقة</span>
              </button>

              {step < STEPS.length - 1 ? (
                <motion.button
                  type="button"
                  disabled={creatingBooking || uploadingPassport}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleNext}
                  className="btn-sheen inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#43060A] hover:bg-[#5C090D] text-[#FDFBF8] text-sm font-bold shadow-md cursor-pointer disabled:opacity-60"
                >
                  {creatingBooking && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span className="relative z-10">
                    {step === 5
                      ? creatingBooking
                        ? 'جاري تسجيل الطلب...'
                        : 'تأكيد البيانات والانتقال لإرسال الجواز'
                      : step === 6
                      ? uploadedPassport
                        ? 'متابعة إلى الإرسال النهائي'
                        : 'المتابعة وإرسال الجواز لاحقاً'
                      : 'الخطوة التالية'}
                  </span>
                  <ArrowLeft className="w-4 h-4 relative z-10" />
                </motion.button>
              ) : (
                <button
                  type="button"
                  onClick={handleStartFresh}
                  className="text-xs sm:text-sm font-semibold text-[#760C11] hover:text-[#43060A] cursor-pointer"
                >
                  إنشاء طلب جديد
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
