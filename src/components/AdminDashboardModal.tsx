import { FormEvent, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Download,
  Eye,
  FileText,
  Lock,
  LogOut,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  AGENCY_INFO,
  BOOKING_STATUS_META,
  BookingStatus,
  buildWhatsAppUrl,
  formatChildAge,
  formatDZD,
} from '../data/umrahData';
import { CINEMA_EASE } from './MotionPrimitives';

interface AdminPassportMeta {
  mimeType: string;
  ext: string;
  sizeBytes: number;
  uploadedAt: string;
  originalLabel: string;
}

interface AdminBooking {
  ref: string;
  createdAt: string;
  updatedAt: string;
  status: BookingStatus;
  fullName: string;
  phone: string;
  dateLabel: string;
  roomName: string;
  roomPrice: number;
  adults: number;
  children: { bracket: 'infant' | 'child'; age: number }[];
  wantsInstallment: boolean;
  totalPrice: number;
  ownerNote: string;
  passport: AdminPassportMeta | null;
}

interface AdminDashboardModalProps {
  open: boolean;
  onClose: () => void;
}

export default function AdminDashboardModal({ open, onClose }: AdminDashboardModalProps) {
  const [token, setToken] = useState<string | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [claimed, setClaimed] = useState(true);
  const [envConfigured, setEnvConfigured] = useState(false);

  // Auth form state
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // Bookings state
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [filter, setFilter] = useState<'all' | BookingStatus>('all');
  const [selectedRef, setSelectedRef] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<BookingStatus>('new');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Secure passport preview blob URL (never public!)
  const [previewBlobUrl, setPreviewBlobUrl] = useState<string | null>(null);
  const [previewMime, setPreviewMime] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  const selectedBooking = bookings.find((b) => b.ref === selectedRef) ?? null;

  const revokePreview = useCallback(() => {
    setPreviewBlobUrl((old) => {
      if (old) URL.revokeObjectURL(old);
      return null;
    });
    setPreviewMime(null);
    setPreviewError(null);
  }, []);

  useEffect(() => {
    return () => {
      revokePreview();
    };
  }, [revokePreview]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setStatusLoading(true);
    fetch('/api/admin/status', {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        setClaimed(Boolean(data.claimed));
        setEnvConfigured(Boolean(data.envConfigured));
        if (!data.authenticated && token) setToken(null);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, token]);

  const fetchBookings = useCallback(async (authToken: string) => {
    setLoadingBookings(true);
    try {
      const res = await fetch('/api/admin/bookings', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        return;
      }
      const data = await res.json();
      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } finally {
      setLoadingBookings(false);
    }
  }, []);

  useEffect(() => {
    if (open && token) {
      fetchBookings(token);
    }
  }, [open, token, fetchBookings]);

  useEffect(() => {
    if (selectedBooking) {
      setStatusDraft(selectedBooking.status);
      setNoteDraft(selectedBooking.ownerNote || '');
      setSaveMessage(null);
      revokePreview();
    }
  }, [selectedBooking?.ref, revokePreview]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!claimed && !envConfigured) {
      if (password.length < 8) {
        setAuthError('يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.');
        return;
      }
      if (password !== confirmPassword) {
        setAuthError('كلمتا المرور غير متطابقتين.');
        return;
      }
    }

    setAuthBusy(true);
    try {
      const endpoint = !claimed && !envConfigured ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'تعذّر تسجيل الدخول.');
        return;
      }
      setClaimed(true);
      setPassword('');
      setConfirmPassword('');
      setToken(data.token);
    } catch {
      setAuthError('تعذّر الاتصال بالسيرفر.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    revokePreview();
    setToken(null);
    setSelectedRef(null);
    setBookings([]);
  };

  const handleSaveBookingUpdate = async () => {
    if (!token || !selectedBooking) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const res = await fetch(`/api/admin/bookings/${encodeURIComponent(selectedBooking.ref)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: statusDraft, ownerNote: noteDraft }),
      });
      const data = await res.json();
      if (res.ok && data.booking) {
        setBookings((prev) =>
          prev.map((b) => (b.ref === data.booking.ref ? data.booking : b))
        );
        setSaveMessage('تم حفظ الحالة والملاحظة بنجاح.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleOpenPassport = async (booking: AdminBooking, download = false) => {
    if (!token || !booking.passport) return;
    setLoadingPreview(true);
    setPreviewError(null);
    try {
      const res = await fetch(
        `/api/admin/bookings/${encodeURIComponent(booking.ref)}/passport${
          download ? '?download=1' : ''
        }`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setPreviewError(err.error || 'تعذّر فتح ملف جواز السفر.');
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      if (download) {
        const a = document.createElement('a');
        a.href = url;
        a.download = `passport-${booking.ref}.${booking.passport.ext}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        revokePreview();
        setPreviewBlobUrl(url);
        setPreviewMime(booking.passport.mimeType);
      }
    } catch {
      setPreviewError('تعذّر تحميل الوثيقة.');
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleDeletePassportFile = async (ref: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/bookings/${encodeURIComponent(ref)}/passport`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      const data = await res.json();
      revokePreview();
      setBookings((prev) => prev.map((b) => (b.ref === ref ? data.booking : b)));
      setSaveMessage('تم حذف ملف الجواز نهائياً من التخزين الخاص.');
    }
  };

  const handleDeleteBooking = async (ref: string) => {
    if (!token) return;
    const res = await fetch(`/api/admin/bookings/${encodeURIComponent(ref)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      revokePreview();
      setBookings((prev) => prev.filter((b) => b.ref !== ref));
      setSelectedRef(null);
    }
  };

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  const stats = {
    total: bookings.length,
    newCount: bookings.filter((b) => b.status === 'new').length,
    reviewCount: bookings.filter((b) => b.status === 'under_review').length,
    confirmedCount: bookings.filter((b) => b.status === 'confirmed').length,
    withPassport: bookings.filter((b) => Boolean(b.passport)).length,
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="بوابة إدارة وكالة ثريا ترافل"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] bg-[#160102]/88 backdrop-blur-md p-3 sm:p-6 flex items-center justify-center overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.32, ease: CINEMA_EASE }}
            dir="rtl"
            className="w-full max-w-6xl max-h-[92vh] bg-[#FAF6F0] text-[#211111] rounded-2xl border border-[#D4B062]/55 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#340407] islamic-lattice text-[#FDFBF8] px-5 sm:px-7 py-4 border-b border-[#D4B062]/30 flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-11 aspect-[1070/897] rounded overflow-hidden border border-[#D4B062]/50 bg-[#6A0202] shrink-0">
                  <img
                    src={AGENCY_INFO.logoSrc}
                    alt="Thoriya Voyages"
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold leading-tight">
                    بوابة صاحب الوكالة
                  </h2>
                  <p className="text-xs text-[#E7CFA0]/85 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>مراجعة طلبات الحجز والاطلاع الآمن على جوازات السفر</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {token && (
                  <>
                    <button
                      type="button"
                      onClick={() => fetchBookings(token)}
                      className="p-2.5 rounded-md border border-[#D4B062]/35 text-[#E7CFA0] hover:bg-[#5C090D] cursor-pointer"
                      aria-label="تحديث القائمة"
                    >
                      <RefreshCw className={`w-4 h-4 ${loadingBookings ? 'animate-spin' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#D4B062]/35 text-xs font-semibold text-[#FAF6F0] hover:bg-[#5C090D] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">خروج</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2.5 rounded-md border border-[#D4B062]/35 text-[#FAF6F0] hover:bg-[#5C090D] cursor-pointer"
                  aria-label="إغلاق البوابة"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7">
              {!token ? (
                <div className="max-w-md mx-auto py-8 space-y-6">
                  <div className="text-center space-y-2">
                    <div className="w-14 h-14 mx-auto rounded-full bg-[#3B0508] text-[#E7CFA0] flex items-center justify-center">
                      <Lock className="w-6 h-6" />
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold">
                      {!claimed && !envConfigured
                        ? 'إعداد كلمة مرور صاحب الوكالة لأول مرة'
                        : 'تسجيل الدخول المحمي'}
                    </h3>
                    <p className="text-sm text-[#4A3535]">
                      {!claimed && !envConfigured
                        ? 'اختر كلمة مرور قوية لحماية طلبات الحجز وملفات جوازات السفر. تُحفظ مشفّرة على السيرفر ولا يمكن تغييرها من الواجهة بعد تعيينها.'
                        : 'هذه المنطقة مخصصة لصاحب وكالة ثريا ترافل فقط لمراجعة الطلبات وملفات الجوازات.'}
                    </p>
                  </div>

                  {statusLoading ? (
                    <p className="text-center text-sm text-[#735C5C]">جاري التحقق...</p>
                  ) : (
                    <form onSubmit={handleAuthSubmit} className="space-y-4">
                      <div>
                        <label htmlFor="admin-pw" className="block text-sm font-semibold mb-1.5">
                          كلمة المرور
                        </label>
                        <input
                          id="admin-pw"
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-md bg-[#FDFBF8] border border-[#D3C4AE] px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#760C11]"
                          required
                        />
                      </div>

                      {!claimed && !envConfigured && (
                        <div>
                          <label htmlFor="admin-pw2" className="block text-sm font-semibold mb-1.5">
                            تأكيد كلمة المرور
                          </label>
                          <input
                            id="admin-pw2"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full rounded-md bg-[#FDFBF8] border border-[#D3C4AE] px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-[#760C11]"
                            required
                          />
                        </div>
                      )}

                      {authError && (
                        <p className="rounded-md bg-red-50 border border-red-200 px-3 py-2 text-xs font-semibold text-red-800">
                          {authError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={authBusy}
                        className="btn-sheen w-full py-3.5 rounded-md bg-[#43060A] hover:bg-[#5C090D] text-[#FDFBF8] font-bold text-sm cursor-pointer disabled:opacity-60"
                      >
                        <span className="relative z-10">
                          {authBusy
                            ? 'جاري التحقق...'
                            : !claimed && !envConfigured
                            ? 'حفظ كلمة المرور وفتح البوابة'
                            : 'دخول آمن إلى لوحة الإدارة'}
                        </span>
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {/* KPI Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {[
                      { label: 'إجمالي الطلبات', val: stats.total },
                      { label: 'طلبات جديدة', val: stats.newCount },
                      { label: 'قيد المراجعة', val: stats.reviewCount },
                      { label: 'تم التأكيد', val: stats.confirmedCount },
                      { label: 'بها جواز مرفق', val: stats.withPassport },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl bg-[#FDFBF8] border border-[#E5D9C6] p-3.5"
                      >
                        <p className="text-[11px] text-[#735C5C]">{item.label}</p>
                        <p className="text-2xl font-extrabold text-[#43060A] tabular-nums mt-0.5">
                          {item.val}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Filter Tabs */}
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        ['all', 'الكل'],
                        ['new', 'طلب جديد'],
                        ['under_review', 'قيد المراجعة'],
                        ['confirmed', 'تم التأكيد'],
                        ['needs_info', 'يحتاج معلومات إضافية'],
                        ['rejected', 'مرفوض'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setFilter(key)}
                        className={`px-3.5 py-2 rounded-md text-xs font-bold border transition-colors cursor-pointer ${
                          filter === key
                            ? 'bg-[#43060A] text-[#FDFBF8] border-[#43060A]'
                            : 'bg-[#FDFBF8] text-[#4A3535] border-[#DFD2BE] hover:border-[#B98F3A]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Master-Detail Bookings Workspace */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* List */}
                    <div className="lg:col-span-5 space-y-2.5">
                      {filtered.length === 0 ? (
                        <div className="rounded-xl bg-[#FDFBF8] border border-dashed border-[#D3C4AE] p-8 text-center text-sm text-[#735C5C]">
                          لا توجد طلبات مطابقة حالياً.
                        </div>
                      ) : (
                        filtered.map((b) => {
                          const meta = BOOKING_STATUS_META[b.status];
                          const active = selectedRef === b.ref;
                          return (
                            <button
                              key={b.ref}
                              type="button"
                              onClick={() => setSelectedRef(b.ref)}
                              className={`w-full text-right rounded-xl p-4 border transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#3B0508] text-[#FDFBF8] border-[#D4B062] shadow-md'
                                  : 'bg-[#FDFBF8] text-[#211111] border-[#E5D9C6] hover:border-[#B98F3A]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <span
                                  className={`text-xs font-bold tabular-nums ${
                                    active ? 'text-[#E7CFA0]' : 'text-[#760C11]'
                                  }`}
                                >
                                  {b.ref}
                                </span>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${meta.colorClass}`}>
                                  {meta.label}
                                </span>
                              </div>
                              <p className="font-bold text-base">{b.fullName}</p>
                              <p className={`text-xs mt-1 tabular-nums ${active ? 'text-[#FAF6F0]/80' : 'text-[#735C5C]'}`}>
                                {b.dateLabel} · {b.roomName} · {formatDZD(b.totalPrice)}
                              </p>
                              {b.passport && (
                                <p className={`mt-1.5 text-[11px] font-semibold flex items-center gap-1 ${active ? 'text-[#E7CFA0]' : 'text-[#0F4D2A]'}`}>
                                  <ShieldCheck className="w-3.5 h-3.5" />
                                  <span>نسخة الجواز مرفقة ({b.passport.ext.toUpperCase()})</span>
                                </p>
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>

                    {/* Detail Inspector */}
                    <div className="lg:col-span-7">
                      {!selectedBooking ? (
                        <div className="rounded-xl bg-[#FDFBF8] border border-dashed border-[#D3C4AE] p-10 text-center text-sm text-[#735C5C]">
                          اختر طلباً من القائمة لعرض تفاصيل الرحلة وملف جواز السفر وإدارة الحالة.
                        </div>
                      ) : (
                        <div className="rounded-xl bg-[#FDFBF8] border border-[#DFD2BE] p-5 sm:p-6 space-y-5">
                          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E5D9C6]">
                            <div>
                              <p className="text-xs font-bold text-[#760C11] tabular-nums">
                                {selectedBooking.ref}
                              </p>
                              <h3 className="font-display text-2xl font-bold mt-0.5">
                                {selectedBooking.fullName}
                              </h3>
                              <p dir="ltr" className="text-right text-sm text-[#4A3535] tabular-nums">
                                {selectedBooking.phone}
                              </p>
                            </div>

                            <a
                              href={buildWhatsAppUrl(
                                [
                                  `السلام عليكم ${selectedBooking.fullName}،`,
                                  `نتواصل معكم من وكالة ثريا ترافل فرع تيارت بخصوص طلبكم رقم ${selectedBooking.ref}.`,
                                  `حالة الطلب: ${BOOKING_STATUS_META[selectedBooking.status].label}.`,
                                  ...(noteDraft.trim() ? [`ملاحظة الوكالة: ${noteDraft.trim()}`] : []),
                                ].join('\n'),
                                selectedBooking.phone
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#25D366] hover:bg-[#1EBE5D] text-[#0A2614] text-xs font-extrabold"
                            >
                              <MessageCircle className="w-4 h-4" />
                              <span>تواصل عبر واتساب</span>
                            </a>
                          </div>

                          <dl className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                              <dt className="text-xs text-[#735C5C]">تاريخ الرحلة</dt>
                              <dd className="font-bold tabular-nums">{selectedBooking.dateLabel}</dd>
                            </div>
                            <div>
                              <dt className="text-xs text-[#735C5C]">نوع الغرفة</dt>
                              <dd className="font-bold">{selectedBooking.roomName}</dd>
                            </div>
                            <div>
                              <dt className="text-xs text-[#735C5C]">المسافرون</dt>
                              <dd className="font-bold tabular-nums">
                                {selectedBooking.adults} بالغين · {selectedBooking.children.length} أطفال
                              </dd>
                            </div>
                            <div>
                              <dt className="text-xs text-[#735C5C]">السعر الإجمالي</dt>
                              <dd className="font-extrabold text-[#5C090D] tabular-nums">
                                {formatDZD(selectedBooking.totalPrice)}
                              </dd>
                            </div>
                            {selectedBooking.children.length > 0 && (
                              <div className="col-span-2">
                                <dt className="text-xs text-[#735C5C]">أعمار الأطفال</dt>
                                <dd className="font-semibold text-xs">
                                  {selectedBooking.children.map((c) => formatChildAge(c)).join(' · ')}
                                </dd>
                              </div>
                            )}
                            <div className="col-span-2">
                              <dt className="text-xs text-[#735C5C]">طلب التقسيط</dt>
                              <dd className="font-semibold text-xs">
                                {selectedBooking.wantsInstallment
                                  ? 'نعم — يرغب بالاستفسار عن التقسيط'
                                  : 'لا — دفع كامل'}
                              </dd>
                            </div>
                          </dl>

                          {/* Secure Passport Section */}
                          <div className="rounded-xl bg-[#F2EBE0] border border-[#D4B062]/45 p-4 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-bold flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4 text-[#760C11]" />
                                <span>ملف جواز السفر المشفّر</span>
                              </p>
                              {selectedBooking.passport && (
                                <span className="text-[11px] text-[#4A3535] tabular-nums">
                                  {selectedBooking.passport.ext.toUpperCase()} ·{' '}
                                  {(selectedBooking.passport.sizeBytes / 1024).toFixed(0)} KB
                                </span>
                              )}
                            </div>

                            {!selectedBooking.passport ? (
                              <p className="text-xs text-[#735C5C]">
                                لم يقم الزبون برفع نسخة جواز السفر لهذا الطلب بعد.
                              </p>
                            ) : (
                              <>
                                <div className="flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    disabled={loadingPreview}
                                    onClick={() => handleOpenPassport(selectedBooking, false)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#43060A] text-[#FDFBF8] text-xs font-bold cursor-pointer"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>{loadingPreview ? 'جاري فك التشفير...' : 'معاينة الجواز'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleOpenPassport(selectedBooking, true)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#FDFBF8] border border-[#D3C4AE] text-xs font-bold cursor-pointer"
                                  >
                                    <Download className="w-3.5 h-3.5" />
                                    <span>تحميل</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDeletePassportFile(selectedBooking.ref)}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white border border-red-300 text-xs font-bold text-red-800 hover:bg-red-50 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>حذف الملف نهائياً</span>
                                  </button>
                                </div>

                                {previewError && (
                                  <p className="text-xs font-semibold text-red-800">{previewError}</p>
                                )}

                                {previewBlobUrl && previewMime?.startsWith('image/') && (
                                  <div className="rounded-lg overflow-hidden border border-[#D4B062]/50 bg-black/5">
                                    <img
                                      src={previewBlobUrl}
                                      alt={`جواز سفر ${selectedBooking.fullName}`}
                                      className="max-h-72 w-full object-contain bg-white"
                                    />
                                  </div>
                                )}

                                {previewBlobUrl && previewMime === 'application/pdf' && (
                                  <div className="rounded-lg bg-white border border-[#D3C4AE] p-3 flex flex-col gap-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="inline-flex items-center gap-2 text-xs font-bold">
                                        <FileText className="w-4 h-4 text-[#760C11]" />
                                        <span>تم فك تشفير ملف PDF وجاهز للعرض</span>
                                      </span>
                                      <span className="text-[11px] text-[#735C5C] sm:hidden">
                                        لأفضل عرض على الهاتف استخدم زر التحميل أعلاه.
                                      </span>
                                    </div>
                                    <iframe
                                      src={previewBlobUrl}
                                      title="معاينة ملف PDF"
                                      className="hidden sm:block w-full h-80 border border-[#E5D9C6] rounded"
                                    />
                                  </div>
                                )}
                              </>
                            )}
                          </div>

                          {/* Status & Owner Note Controls */}
                          <div className="space-y-3 pt-2 border-t border-[#E5D9C6]">
                            <div>
                              <label htmlFor="adm-status" className="block text-xs font-bold mb-1.5">
                                حالة الطلب (القرار النهائي لصاحب الوكالة)
                              </label>
                              <select
                                id="adm-status"
                                value={statusDraft}
                                onChange={(e) => setStatusDraft(e.target.value as BookingStatus)}
                                className="w-full rounded-md bg-[#FAF6F0] border border-[#D3C4AE] px-3 py-2.5 text-sm font-semibold"
                              >
                                <option value="new">طلب جديد</option>
                                <option value="under_review">قيد المراجعة</option>
                                <option value="confirmed">تم التأكيد</option>
                                <option value="needs_info">يحتاج معلومات إضافية</option>
                                <option value="rejected">مرفوض</option>
                              </select>
                            </div>

                            <div>
                              <label htmlFor="adm-note" className="block text-xs font-bold mb-1.5">
                                ملاحظة للزبون
                              </label>
                              <textarea
                                id="adm-note"
                                rows={2}
                                value={noteDraft}
                                onChange={(e) => setNoteDraft(e.target.value)}
                                placeholder="مثال: يرجى إرسال صورة أوضح لصفحة المعلومات أو التواصل لتنظيم التقسيط..."
                                className="w-full rounded-md bg-[#FAF6F0] border border-[#D3C4AE] px-3 py-2.5 text-sm"
                              />
                            </div>

                            {saveMessage && (
                              <p className="text-xs font-semibold text-[#0F4D2A] flex items-center gap-1.5">
                                <Check className="w-4 h-4" />
                                <span>{saveMessage}</span>
                              </p>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <button
                                type="button"
                                disabled={saving}
                                onClick={handleSaveBookingUpdate}
                                className="px-5 py-2.5 rounded-md bg-[#43060A] hover:bg-[#5C090D] text-[#FDFBF8] text-xs font-bold cursor-pointer disabled:opacity-60"
                              >
                                {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteBooking(selectedBooking.ref)}
                                className="text-xs font-semibold text-red-800 hover:text-red-950 cursor-pointer"
                              >
                                حذف الطلب بالكامل
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
