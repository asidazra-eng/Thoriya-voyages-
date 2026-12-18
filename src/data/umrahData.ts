export type BookingStatus =
  | 'new'
  | 'under_review'
  | 'confirmed'
  | 'needs_info'
  | 'rejected';

export const BOOKING_STATUS_META: Record<
  BookingStatus,
  { label: string; colorClass: string }
> = {
  new: {
    label: 'طلب جديد',
    colorClass: 'text-[#5C090D] bg-[#F2EBE0] border-[#D4B062]/60',
  },
  under_review: {
    label: 'قيد المراجعة',
    colorClass: 'text-[#7A4E0B] bg-[#FDF4DC] border-[#D4B062]/75',
  },
  confirmed: {
    label: 'تم التأكيد',
    colorClass: 'text-[#0F4D2A] bg-[#E3F5EB] border-[#25A25A]/50',
  },
  needs_info: {
    label: 'يحتاج معلومات إضافية',
    colorClass: 'text-[#6A3B08] bg-[#FDEEDC] border-[#C97B2B]/50',
  },
  rejected: {
    label: 'مرفوض',
    colorClass: 'text-[#6E1216] bg-[#FCE7E8] border-[#B23238]/50',
  },
};

export interface RoomOption {
  id: 'quad' | 'triple' | 'double' | 'single';
  name: string;
  occupancyLabel: string;
  capacity: number;
  price: number;
  summary: string;
}

export interface DepartureDate {
  id: string;
  label: string;
  shortLabel: string;
  note: string;
}

export interface ChildTraveler {
  id: string;
  bracket: 'infant' | 'child';
  age: number;
}

export interface JourneyChapter {
  id: 'madinah' | 'makkah';
  order: string;
  city: string;
  subtitle: string;
  nights: number;
  nightsLabel: string;
  hotel: string;
  description: string;
  highlights: string[];
  primaryImage: string;
  primaryAlt: string;
  secondaryImage: string;
  secondaryAlt: string;
}

export const AGENCY_INFO = {
  brandLatin: 'THORIYA VOYAGES',
  brandArabic: 'وكالة ثريا ترافل فرع تيارت',
  brandAltArabic: 'ثريا ترافل تورز',
  logoSrc: '/assets/aistudio/1797613392502_33124025.jpg',
  whatsappNumber: '213559880840',
  whatsappDisplay: '+213 559 88 08 40',
  phones: [
    { display: '0559 88 08 40', href: 'tel:+213559880840', label: 'الواتساب والاتصال المباشر' },
    { display: '0670 71 08 36', href: 'tel:+213670710836', label: 'خدمة الزبائن' },
    { display: '0560 03 55 19', href: 'tel:+213560035519', label: 'الاستفسار والحجز' },
    { display: '0551 03 55 21', href: 'tel:+213551035521', label: 'الاستفسار والحجز' },
    { display: '0776 43 32 96', href: 'tel:+213776433296', label: 'الاستفسار والحجز' },
  ],
  email: 'Thoriyatraveltiaret@gmail.com',
  branchAddress: 'طريق سوقر، مقابل فندق بوعزة، تيارت 14000',
  headquarters: 'الشراقة، الجزائر العاصمة',
  installmentHeadline: 'إمكانية التقسيط',
  installmentQuote: 'نحن لا نغيّر السعر، بل نسهّل عليكم طريقة الدفع فقط.',
};

export const HERO_MEDIA = {
  kaabaNight: '/src/assets/images/hero_kaaba_night_1797633277102.jpg',
};

export const ROUTE_STEPS = [
  { id: 'alg-out', from: 'الجزائر', to: 'جدة', mode: 'plane' as const },
  { id: 'jed-med', from: 'جدة', to: 'المدينة المنورة', mode: 'bus' as const },
  { id: 'med-mak', from: 'المدينة المنورة', to: 'مكة المكرمة', mode: 'bus' as const },
  { id: 'jed-ret', from: 'جدة', to: 'الجزائر', mode: 'plane' as const },
];

export const DEPARTURE_DATES: DepartureDate[] = [
  {
    id: '2026-12-29',
    label: '29 ديسمبر 2026',
    shortLabel: '29 ديسمبر 2026',
    note: 'الرحلة الأولى',
  },
  {
    id: '2027-01-10',
    label: '10 جانفي 2027',
    shortLabel: '10 جانفي 2027',
    note: 'عمرة شعبان — الرحلة الثانية',
  },
];

export const JOURNEY_CHAPTERS: JourneyChapter[] = [
  {
    id: 'madinah',
    order: '01',
    city: 'المدينة المنورة',
    subtitle: 'أولى محطات السكينة في رحاب المسجد النبوي الشريف',
    nights: 3,
    nightsLabel: '03 ليالٍ',
    hotel: 'فندق المدينة المركزية',
    description:
      'تبدأ رحلتكم المباركة بالوصول إلى طيبة الطيبة، حيث السكينة والطمأنينة في جوار المسجد النبوي الشريف، وإقامة مريحة لمدة 3 ليالٍ في فندق المدينة المركزية قبل الانطلاق نحو مكة المكرمة.',
    highlights: [
      'إقامة لمدة 03 ليالٍ في فندق المدينة المركزية',
      'انطلاقة هادئة وتنقل منظم من مطار جدة إلى المدينة المنورة',
      'مرافقة متواصلة لتيسير المناسك والزيارات',
    ],
    primaryImage: '/src/assets/images/madinah_nabawi_sunset_1797633276872.jpg',
    primaryAlt: 'المسجد النبوي الشريف والقبة الخضراء عند الغروب في المدينة المنورة',
    secondaryImage: '/src/assets/images/madinah_umbrellas_dawn_1797633277233.jpg',
    secondaryAlt: 'مظلات ساحات المسجد النبوي الشريف في ضوء الفجر',
  },
  {
    id: 'makkah',
    order: '02',
    city: 'مكة المكرمة',
    subtitle: 'قلب الرحلة الروحانية في رحاب الكعبة المشرفة',
    nights: 11,
    nightsLabel: '11 ليلة',
    hotel: 'فندق شذى الوسام 1',
    description:
      'بعد التوجه براً من المدينة المنورة إلى مكة المكرمة، تمضون 11 ليلة إيمانية في فندق شذى الوسام 1، تفرّغاً للطواف والصلاة والدعاء في رحاب البيت الحرام، لتُختتم الرحلة بالعودة من جدة إلى الجزائر.',
    highlights: [
      'إقامة لمدة 11 ليلة في فندق شذى الوسام 1',
      'تنقل مريح من المدينة المنورة إلى مكة المكرمة',
      'رحلة عودة منظمة عبر مطار جدة نحو الجزائر',
    ],
    primaryImage: '/src/assets/images/makkah_haram_dawn_1797633277200.jpg',
    primaryAlt: 'الكعبة المشرفة والمسجد الحرام في إشراقة الصباح بمكة المكرمة',
    secondaryImage: '/src/assets/images/makkah_spiritual_detail_1797633276893.jpg',
    secondaryAlt: 'أروقة المسجد الحرام المضاءة بالفوانيس الدافئة مع إطلالة على الكعبة المشرفة',
  },
];

export const ROOM_OPTIONS: RoomOption[] = [
  {
    id: 'quad',
    name: 'غرفة رباعية',
    occupancyLabel: '4 أفراد في الغرفة',
    capacity: 4,
    price: 239000,
    summary: 'الخيار الأكثر ملاءمة للعائلات والمجموعات الراغبة في التوازن بين الراحة والسعر.',
  },
  {
    id: 'triple',
    name: 'غرفة ثلاثية',
    occupancyLabel: '3 أفراد في الغرفة',
    capacity: 3,
    price: 260000,
    summary: 'مساحة مريحة ومناسبة لثلاثة مسافرين أو أسرة صغيرة.',
  },
  {
    id: 'double',
    name: 'غرفة ثنائية',
    occupancyLabel: 'فردان في الغرفة',
    capacity: 2,
    price: 305000,
    summary: 'خصوصية وهدوء مثاليان للزوجين أو الرفيقين في رحلة العمر.',
  },
  {
    id: 'single',
    name: 'غرفة فردية',
    occupancyLabel: 'فرد واحد في الغرفة',
    capacity: 1,
    price: 450000,
    summary: 'استقلالية كاملة وراحة تامة لمن يفضل الإقامة المنفردة.',
  },
];

export const CHILD_PRICING = {
  infant: {
    id: 'infant' as const,
    label: 'أقل من سنتين',
    shortLabel: 'رضيع (أقل من سنتين)',
    price: 85000,
    minAge: 0,
    maxAge: 1,
  },
  child: {
    id: 'child' as const,
    label: 'من سنتين إلى 11.99 سنة',
    shortLabel: 'طفل (2 إلى 11.99 سنة)',
    price: 165000,
    minAge: 2,
    maxAge: 11,
  },
};

export function formatDZD(amount: number): string {
  return `${amount.toLocaleString('en-US')} دج`;
}

export function formatChildAge(child: { bracket: 'infant' | 'child'; age: number }): string {
  if (child.bracket === 'infant') {
    return child.age === 0 ? 'أقل من سنة' : 'سنة واحدة';
  }
  return `${child.age} سنوات`;
}

export interface BookingMessageInput {
  bookingRef?: string;
  statusLabel?: string;
  passportUploaded?: boolean;
  fullName: string;
  phone: string;
  dateLabel: string;
  roomName: string;
  roomPrice: number;
  adults: number;
  children: { bracket: 'infant' | 'child'; age: number }[];
  wantsInstallment: boolean;
  totalPrice: number;
}

/**
 * Generates a structured Arabic WhatsApp message.
 * Security rule: NEVER include passport images, files, or document URLs here.
 */
export function buildBookingWhatsAppMessage(input: BookingMessageInput): string {
  const infantCount = input.children.filter((c) => c.bracket === 'infant').length;
  const childCount = input.children.filter((c) => c.bracket === 'child').length;

  const childrenDetails =
    input.children.length === 0
      ? 'لا يوجد'
      : input.children
          .map(
            (child, idx) =>
              `  • طفل ${idx + 1}: ${
                child.bracket === 'infant' ? 'أقل من سنتين' : 'من 2 إلى 11.99 سنة'
              } (${formatChildAge(child)}) — ${formatDZD(
                child.bracket === 'infant' ? CHILD_PRICING.infant.price : CHILD_PRICING.child.price
              )}`
          )
          .join('\n');

  const lines = [
    'السلام عليكم ورحمة الله وبركاته،',
    'أرغب في متابعة طلب حجز العمرة مع وكالة ثريا ترافل (فرع تيارت).',
    '',
    ...(input.bookingRef ? [`رقم الطلب: ${input.bookingRef}`] : []),
    ...(input.statusLabel ? [`حالة الطلب: ${input.statusLabel}`] : []),
    `نسخة جواز السفر: ${
      input.passportUploaded
        ? 'تم رفعها عبر القناة الآمنة الخاصة بالوكالة'
        : 'لم تُرفع بعد (سيتم تزويد الوكالة بها لاحقاً)'
    }`,
    '',
    '— بيانات صاحب الطلب —',
    `الاسم الكامل: ${input.fullName.trim()}`,
    `رقم الهاتف: ${input.phone.trim()}`,
    '',
    '— تفاصيل الرحلة المختارة —',
    `تاريخ الرحلة: ${input.dateLabel}`,
    `نوع الغرفة: ${input.roomName} (${formatDZD(input.roomPrice)} للفرد)`,
    `عدد البالغين: ${input.adults}`,
    `عدد الأطفال: ${input.children.length}${
      input.children.length > 0 ? ` (رضّع: ${infantCount} | أطفال: ${childCount})` : ''
    }`,
    `تفاصيل أعمار الأطفال:\n${childrenDetails}`,
    `طريقة الدفع المفضلة: ${
      input.wantsInstallment ? 'أرغب بالاستفسار عن نظام التقسيط' : 'دفع كامل'
    }`,
    '',
    `السعر الإجمالي المحسوب: ${formatDZD(input.totalPrice)}`,
    '',
    'ملاحظة: هذا طلب أولي للتواصل والتأكيد النهائي من طرف الوكالة.',
  ];

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string, targetPhone?: string): string {
  const digits = targetPhone
    ? targetPhone.replace(/[^\d+]/g, '').replace(/^0/, '213').replace(/^\+/, '')
    : AGENCY_INFO.whatsappNumber;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildInstallmentInquiryUrl(): string {
  const text = [
    'السلام عليكم ورحمة الله وبركاته،',
    'أرغب في الاستفسار عن تفاصيل وشروط إمكانية التقسيط لعرض عمرة شعبان (29 ديسمبر 2026 / 10 جانفي 2027) مع وكالة ثريا ترافل فرع تيارت.',
  ].join('\n');
  return buildWhatsAppUrl(text);
}
