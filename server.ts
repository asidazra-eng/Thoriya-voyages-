import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// ── Private Storage Confinement (strictly outside public/ and dist/) ──
const PRIVATE_STORAGE_DIR = path.resolve(process.cwd(), 'private_storage');
const PRIVATE_PASSPORTS_DIR = path.resolve(PRIVATE_STORAGE_DIR, 'passports');
const BOOKINGS_FILE = path.resolve(PRIVATE_STORAGE_DIR, 'bookings.json');
const ADMIN_FILE = path.resolve(PRIVATE_STORAGE_DIR, 'admin.json');

fs.mkdirSync(PRIVATE_PASSPORTS_DIR, { recursive: true, mode: 0o700 });

// ── Authoritative Pricing & Date Tables (never trust client totals) ──
const OFFICIAL_DATES: Record<string, string> = {
  '2026-12-29': '29 ديسمبر 2026',
  '2027-01-10': '10 جانفي 2027',
};

const OFFICIAL_ROOMS: Record<string, { name: string; price: number }> = {
  quad: { name: 'غرفة رباعية', price: 239000 },
  triple: { name: 'غرفة ثلاثية', price: 260000 },
  double: { name: 'غرفة ثنائية', price: 305000 },
  single: { name: 'غرفة فردية', price: 450000 },
};

const INFANT_PRICE = 85000;
const CHILD_PRICE = 165000;

export type BookingStatus =
  | 'new'
  | 'under_review'
  | 'confirmed'
  | 'needs_info'
  | 'rejected';

const ALLOWED_STATUSES: ReadonlySet<BookingStatus> = new Set([
  'new',
  'under_review',
  'confirmed',
  'needs_info',
  'rejected',
]);

interface ChildEntry {
  bracket: 'infant' | 'child';
  age: number;
}

interface PassportMeta {
  storageId: string; // Random UUID filename inside private_storage/passports/
  mimeType: 'image/jpeg' | 'image/png' | 'application/pdf';
  ext: 'jpg' | 'png' | 'pdf';
  sizeBytes: number;
  uploadedAt: string;
  originalLabel: string; // Sanitized display name only (never used for disk path)
}

interface BookingRecord {
  ref: string;
  createdAt: string;
  updatedAt: string;
  status: BookingStatus;
  fullName: string;
  phone: string;
  dateId: string;
  dateLabel: string;
  roomId: string;
  roomName: string;
  roomPrice: number;
  adults: number;
  children: ChildEntry[];
  wantsInstallment: boolean;
  totalPrice: number;
  ownerNote: string;
  uploadTokenHash: string;
  passport: PassportMeta | null;
}

interface AdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

// ── Encryption Key (env var preferred; ephemeral in-memory fallback for dev) ──
const RAW_ENC_KEY = process.env.PASSPORT_ENCRYPTION_KEY?.trim();
const ENCRYPTION_KEY = RAW_ENC_KEY
  ? crypto.createHash('sha256').update(RAW_ENC_KEY).digest()
  : crypto.randomBytes(32);

if (!RAW_ENC_KEY) {
  console.warn(
    '[THORIYA] PASSPORT_ENCRYPTION_KEY is not set; using an ephemeral in-memory AES-256-GCM key for this server session. Set it in Secrets before production deployment.'
  );
}

function encryptBuffer(plain: Buffer): Buffer {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
  const tag = cipher.getAuthTag();
  // Format: [12-byte IV][16-byte AuthTag][ciphertext]
  return Buffer.concat([iv, tag, encrypted]);
}

function decryptBuffer(payload: Buffer): Buffer {
  const iv = payload.subarray(0, 12);
  const tag = payload.subarray(12, 28);
  const ciphertext = payload.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

// ── Atomic JSON persistence helpers ──
function atomicWriteJson(targetPath: string, data: unknown) {
  const tmpPath = `${targetPath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { mode: 0o600 });
  fs.renameSync(tmpPath, targetPath);
}

function loadBookings(): BookingRecord[] {
  try {
    if (!fs.existsSync(BOOKINGS_FILE)) return [];
    const raw = fs.readFileSync(BOOKINGS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveBookings(bookings: BookingRecord[]) {
  atomicWriteJson(BOOKINGS_FILE, bookings);
}

function loadAdminCred(): AdminCredential | null {
  try {
    if (!fs.existsSync(ADMIN_FILE)) return null;
    const parsed = JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8'));
    if (typeof parsed?.salt === 'string' && typeof parsed?.hash === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

// ── Safe Password Hashing (scrypt + constant-time comparison) ──
function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, Buffer.from(salt, 'hex'), 64).toString('hex');
  return { salt, hash: derived };
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

// ── In-Memory Admin Session Store (Bearer tokens only, zero localStorage) ──
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const sessions = new Map<string, number>();

function createSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(hashToken(token), Date.now() + SESSION_TTL_MS);
  return token;
}

function extractBearer(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token.length > 10 ? token : null;
}

function isValidSession(req: Request): boolean {
  const token = extractBearer(req);
  if (!token) return false;
  const key = hashToken(token);
  const expiry = sessions.get(key);
  if (!expiry || Date.now() > expiry) {
    sessions.delete(key);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!isValidSession(req)) {
    res.status(401).json({ error: 'يلزم تسجيل الدخول بصلاحية صاحب الوكالة.' });
    return;
  }
  next();
}

// ── Lightweight Per-IP Rate Limiting ──
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    if (rateBuckets.size > 1000) {
      for (const [k, v] of rateBuckets) {
        if (now > v.resetAt) rateBuckets.delete(k);
      }
    }
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    bucket.count += 1;
    if (bucket.count > maxRequests) {
      res.status(429).json({ error: 'تم تجاوز عدد المحاولات المسموح به. يرجى المحاولة لاحقاً.' });
      return;
    }
    next();
  };
}

// ── Strict Path Confinement for Passport Blobs ──
function resolvePassportPath(storageId: string): string | null {
  if (!/^[0-9a-f\-]{36}\.enc$/.test(storageId)) return null;
  const resolved = path.resolve(PRIVATE_PASSPORTS_DIR, storageId);
  if (!resolved.startsWith(PRIVATE_PASSPORTS_DIR + path.sep)) return null;
  return resolved;
}

function unlinkPassportSafe(passport: PassportMeta | null) {
  if (!passport) return;
  const filePath = resolvePassportPath(passport.storageId);
  if (filePath && fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // Ignore already deleted file
    }
  }
}

// ── Real Magic-Byte File Validation (JPG / PNG / PDF only) ──
function detectAllowedFileType(
  buffer: Buffer
): { mimeType: PassportMeta['mimeType']; ext: PassportMeta['ext'] } | null {
  if (buffer.length < 8) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: 'jpg' };
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { mimeType: 'image/png', ext: 'png' };
  }
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    return { mimeType: 'application/pdf', ext: 'pdf' };
  }
  return null;
}

function sanitizeDisplayFilename(name: string): string {
  const base = path.basename(name || 'passport');
  return base.replace(/[^\w.\-\u0600-\u06FF ]+/g, '_').slice(0, 80) || 'passport';
}

function sanitizeBookingForAdmin(b: BookingRecord) {
  return {
    ref: b.ref,
    createdAt: b.createdAt,
    updatedAt: b.updatedAt,
    status: b.status,
    fullName: b.fullName,
    phone: b.phone,
    dateId: b.dateId,
    dateLabel: b.dateLabel,
    roomId: b.roomId,
    roomName: b.roomName,
    roomPrice: b.roomPrice,
    adults: b.adults,
    children: b.children,
    wantsInstallment: b.wantsInstallment,
    totalPrice: b.totalPrice,
    ownerNote: b.ownerNote,
    passport: b.passport
      ? {
          mimeType: b.passport.mimeType,
          ext: b.passport.ext,
          sizeBytes: b.passport.sizeBytes,
          uploadedAt: b.passport.uploadedAt,
          originalLabel: b.passport.originalLabel,
        }
      : null,
  };
}

function generateBookingRef(existing: BookingRecord[]): string {
  const used = new Set(existing.map((b) => b.ref));
  for (let i = 0; i < 20; i++) {
    const code = crypto.randomInt(1000, 9999);
    const ref = `TV-2027-${code}`;
    if (!used.has(ref)) return ref;
  }
  return `TV-2027-${Date.now().toString().slice(-6)}`;
}

// ── Multer Uploader (in-memory only; max 10MB) ──
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
});

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  // Baseline security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });

  // Strictly block direct access to private storage or sensitive server files
  app.use((req, res, next) => {
    const lowerPath = req.path.toLowerCase();
    if (
      lowerPath === '/private_storage' ||
      lowerPath.startsWith('/private_storage/') ||
      lowerPath === '/server.ts' ||
      lowerPath === '/.env' ||
      lowerPath.startsWith('/.env.')
    ) {
      res.status(404).end();
      return;
    }
    next();
  });

  // Never cache API responses
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, private');
    next();
  });

  // ── 1. Public Booking Creation (server recalculates exact price) ──
  app.post('/api/bookings', rateLimit(20, 15 * 60 * 1000), (req: Request, res: Response) => {
    const body = req.body ?? {};
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
    const dateId = typeof body.dateId === 'string' ? body.dateId : '';
    const roomId = typeof body.roomId === 'string' ? body.roomId : '';
    const adults = Number(body.adults);
    const wantsInstallment = Boolean(body.wantsInstallment);
    const rawChildren = Array.isArray(body.children) ? body.children : [];

    if (fullName.length < 3 || fullName.length > 100) {
      res.status(400).json({ error: 'يرجى إدخال الاسم الكامل بشكل صحيح.' });
      return;
    }
    const cleanedPhone = phone.replace(/[\s\-()]/g, '');
    if (!/^(?:\+?213|0)[5-7]\d{8}$/.test(cleanedPhone) && !/^\+?\d{9,15}$/.test(cleanedPhone)) {
      res.status(400).json({ error: 'يرجى إدخال رقم هاتف صحيح.' });
      return;
    }
    const dateLabel = OFFICIAL_DATES[dateId];
    const roomInfo = OFFICIAL_ROOMS[roomId];
    if (!dateLabel || !roomInfo) {
      res.status(400).json({ error: 'تاريخ الرحلة أو نوع الغرفة غير صالح.' });
      return;
    }
    if (!Number.isInteger(adults) || adults < 1 || adults > 20) {
      res.status(400).json({ error: 'عدد البالغين يجب أن يكون بين 1 و20.' });
      return;
    }
    if (rawChildren.length > 10) {
      res.status(400).json({ error: 'الحد الأقصى لعدد الأطفال هو 10.' });
      return;
    }

    const children: ChildEntry[] = [];
    for (const item of rawChildren) {
      const bracket = item?.bracket;
      const age = Number(item?.age);
      if (bracket === 'infant' && Number.isInteger(age) && age >= 0 && age <= 1) {
        children.push({ bracket: 'infant', age });
      } else if (bracket === 'child' && Number.isInteger(age) && age >= 2 && age <= 11) {
        children.push({ bracket: 'child', age });
      } else {
        res.status(400).json({ error: 'بيانات عمر أحد الأطفال غير صالحة.' });
        return;
      }
    }

    const infantCount = children.filter((c) => c.bracket === 'infant').length;
    const childCount = children.filter((c) => c.bracket === 'child').length;
    const totalPrice =
      adults * roomInfo.price + infantCount * INFANT_PRICE + childCount * CHILD_PRICE;

    const bookings = loadBookings();
    const ref = generateBookingRef(bookings);
    const uploadToken = crypto.randomBytes(24).toString('hex');
    const now = new Date().toISOString();

    const record: BookingRecord = {
      ref,
      createdAt: now,
      updatedAt: now,
      status: 'new',
      fullName,
      phone,
      dateId,
      dateLabel,
      roomId,
      roomName: roomInfo.name,
      roomPrice: roomInfo.price,
      adults,
      children,
      wantsInstallment,
      totalPrice,
      ownerNote: '',
      uploadTokenHash: hashToken(uploadToken),
      passport: null,
    };

    bookings.unshift(record);
    saveBookings(bookings);

    res.status(201).json({
      ref: record.ref,
      status: record.status,
      totalPrice: record.totalPrice,
      uploadToken,
      createdAt: record.createdAt,
    });
  });

  // ── 2. Secure Encrypted Passport Upload (requires booking's one-time uploadToken) ──
  app.post(
    '/api/bookings/:ref/passport',
    rateLimit(15, 15 * 60 * 1000),
    (req: Request, res: Response, next: NextFunction) => {
      upload.single('passport')(req, res, (err: unknown) => {
        if (err) {
          res.status(400).json({
            error: 'تعذّر رفع الملف. تأكد من أن حجمه لا يتجاوز 10 ميجابايت وأنه بصيغة JPG أو PNG أو PDF.',
          });
          return;
        }
        next();
      });
    },
    (req: Request, res: Response) => {
      const ref = req.params.ref;
      const uploadToken = String(req.headers['x-upload-token'] || '');
      if (!/^TV-2027-\d{4,6}$/.test(ref) || uploadToken.length < 16) {
        res.status(403).json({ error: 'طلب رفع غير مصرح به.' });
        return;
      }

      const bookings = loadBookings();
      const idx = bookings.findIndex((b) => b.ref === ref);
      if (idx === -1) {
        res.status(404).json({ error: 'لم يتم العثور على طلب الحجز.' });
        return;
      }
      if (!safeCompareStrings(bookings[idx].uploadTokenHash, hashToken(uploadToken))) {
        res.status(403).json({ error: 'رمز الرفع غير صحيح لهذا الحجز.' });
        return;
      }

      const file = req.file;
      if (!file || !file.buffer) {
        res.status(400).json({ error: 'يرجى اختيار ملف جواز السفر.' });
        return;
      }

      const detected = detectAllowedFileType(file.buffer);
      if (!detected) {
        res.status(400).json({
          error: 'صيغة الملف غير مدعومة أو تالفة. يُقبل فقط JPG وPNG وPDF.',
        });
        return;
      }

      // Delete any previous passport file before replacing
      unlinkPassportSafe(bookings[idx].passport);

      const storageId = `${crypto.randomUUID()}.${'enc'}`;
      const targetPath = resolvePassportPath(storageId);
      if (!targetPath) {
        res.status(500).json({ error: 'تعذّر حفظ الملف بأمان.' });
        return;
      }

      const encrypted = encryptBuffer(file.buffer);
      fs.writeFileSync(targetPath, encrypted, { mode: 0o600 });

      const meta: PassportMeta = {
        storageId,
        mimeType: detected.mimeType,
        ext: detected.ext,
        sizeBytes: file.size,
        uploadedAt: new Date().toISOString(),
        originalLabel: sanitizeDisplayFilename(file.originalname),
      };

      bookings[idx].passport = meta;
      bookings[idx].status = 'under_review';
      bookings[idx].updatedAt = new Date().toISOString();
      saveBookings(bookings);

      res.status(200).json({
        uploaded: true,
        ref: bookings[idx].ref,
        status: bookings[idx].status,
        passport: {
          mimeType: meta.mimeType,
          ext: meta.ext,
          sizeBytes: meta.sizeBytes,
          uploadedAt: meta.uploadedAt,
          originalLabel: meta.originalLabel,
        },
      });
    }
  );

  // ── 3. Customer Passport Removal Before Final Review (same uploadToken) ──
  app.delete('/api/bookings/:ref/passport', (req: Request, res: Response) => {
    const ref = req.params.ref;
    const uploadToken = String(req.headers['x-upload-token'] || '');
    if (!/^TV-2027-\d{4,6}$/.test(ref) || uploadToken.length < 16) {
      res.status(403).json({ error: 'طلب غير مصرح به.' });
      return;
    }

    const bookings = loadBookings();
    const idx = bookings.findIndex((b) => b.ref === ref);
    if (idx === -1) {
      res.status(404).json({ error: 'لم يتم العثور على طلب الحجز.' });
      return;
    }
    if (!safeCompareStrings(bookings[idx].uploadTokenHash, hashToken(uploadToken))) {
      res.status(403).json({ error: 'رمز الوصول غير صحيح.' });
      return;
    }

    unlinkPassportSafe(bookings[idx].passport);
    bookings[idx].passport = null;
    bookings[idx].status = 'new';
    bookings[idx].updatedAt = new Date().toISOString();
    saveBookings(bookings);

    res.json({ deleted: true, ref, status: bookings[idx].status });
  });

  // ── 4. Admin Auth Status / First-Run Claim / Login / Logout ──
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSWORD?.trim());
    const claimed = Boolean(loadAdminCred());
    res.json({
      envConfigured,
      claimed: envConfigured || claimed,
      authenticated: isValidSession(req),
    });
  });

  app.post('/api/admin/setup', rateLimit(10, 15 * 60 * 1000), (req: Request, res: Response) => {
    if (process.env.ADMIN_PASSWORD?.trim()) {
      res.status(403).json({ error: 'تم ضبط كلمة مرور الإدارة عبر إعدادات السيرفر.' });
      return;
    }
    if (loadAdminCred()) {
      res.status(403).json({ error: 'تم تعيين كلمة مرور الإدارة مسبقاً.' });
      return;
    }

    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    const cred: AdminCredential = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    atomicWriteJson(ADMIN_FILE, cred);

    const token = createSession();
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', rateLimit(12, 15 * 60 * 1000), (req: Request, res: Response) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!password) {
      res.status(400).json({ error: 'يرجى إدخال كلمة المرور.' });
      return;
    }

    const envPass = process.env.ADMIN_PASSWORD?.trim();
    if (envPass) {
      if (!safeCompareStrings(password, envPass)) {
        res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
        return;
      }
      res.json({ token: createSession() });
      return;
    }

    const cred = loadAdminCred();
    if (!cred) {
      res.status(409).json({ error: 'لم يتم إعداد كلمة مرور الإدارة بعد.' });
      return;
    }

    const check = hashPassword(password, cred.salt);
    if (!safeCompareStrings(check.hash, cred.hash)) {
      res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
      return;
    }

    res.json({ token: createSession() });
  });

  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearer(req);
    if (token) sessions.delete(hashToken(token));
    res.json({ ok: true });
  });

  // ── 5. Protected Agency Owner Routes ──
  app.get('/api/admin/bookings', requireAdmin, (_req: Request, res: Response) => {
    const bookings = loadBookings().map(sanitizeBookingForAdmin);
    res.json({ bookings });
  });

  app.patch('/api/admin/bookings/:ref', requireAdmin, (req: Request, res: Response) => {
    const ref = req.params.ref;
    if (!/^TV-2027-\d{4,6}$/.test(ref)) {
      res.status(400).json({ error: 'رقم الطلب غير صالح.' });
      return;
    }
    const bookings = loadBookings();
    const idx = bookings.findIndex((b) => b.ref === ref);
    if (idx === -1) {
      res.status(404).json({ error: 'الطلب غير موجود.' });
      return;
    }

    const nextStatus = req.body?.status;
    if (nextStatus !== undefined) {
      if (!ALLOWED_STATUSES.has(nextStatus as BookingStatus)) {
        res.status(400).json({ error: 'حالة الطلب غير صالحة.' });
        return;
      }
      bookings[idx].status = nextStatus as BookingStatus;
    }

    if (typeof req.body?.ownerNote === 'string') {
      bookings[idx].ownerNote = req.body.ownerNote.trim().slice(0, 1000);
    }

    bookings[idx].updatedAt = new Date().toISOString();
    saveBookings(bookings);
    res.json({ booking: sanitizeBookingForAdmin(bookings[idx]) });
  });

  // Stream decrypted passport file strictly to authenticated owner
  app.get('/api/admin/bookings/:ref/passport', requireAdmin, (req: Request, res: Response) => {
    const ref = req.params.ref;
    if (!/^TV-2027-\d{4,6}$/.test(ref)) {
      res.status(400).json({ error: 'رقم الطلب غير صالح.' });
      return;
    }
    const booking = loadBookings().find((b) => b.ref === ref);
    if (!booking || !booking.passport) {
      res.status(404).json({ error: 'لا يوجد ملف جواز مرفق لهذا الطلب.' });
      return;
    }

    const filePath = resolvePassportPath(booking.passport.storageId);
    if (!filePath || !fs.existsSync(filePath)) {
      res.status(404).json({ error: 'تعذّر العثور على الملف المشفّر.' });
      return;
    }

    try {
      const encrypted = fs.readFileSync(filePath);
      const plain = decryptBuffer(encrypted);
      const download = req.query.download === '1';
      res.setHeader('Content-Type', booking.passport.mimeType);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'no-store, private');
      res.setHeader(
        'Content-Disposition',
        `${download ? 'attachment' : 'inline'}; filename="passport-${booking.ref}.${booking.passport.ext}"`
      );
      res.send(plain);
    } catch {
      res.status(500).json({
        error:
          'تعذّر فك تشفير الملف. يرجى التحقق من ثبات متغير PASSPORT_ENCRYPTION_KEY في إعدادات السيرفر.',
      });
    }
  });

  // Retention Policy: Permanently delete passport document while preserving booking record
  app.delete('/api/admin/bookings/:ref/passport', requireAdmin, (req: Request, res: Response) => {
    const ref = req.params.ref;
    if (!/^TV-2027-\d{4,6}$/.test(ref)) {
      res.status(400).json({ error: 'رقم الطلب غير صالح.' });
      return;
    }
    const bookings = loadBookings();
    const idx = bookings.findIndex((b) => b.ref === ref);
    if (idx === -1) {
      res.status(404).json({ error: 'الطلب غير موجود.' });
      return;
    }
    unlinkPassportSafe(bookings[idx].passport);
    bookings[idx].passport = null;
    bookings[idx].updatedAt = new Date().toISOString();
    saveBookings(bookings);
    res.json({ deleted: true, booking: sanitizeBookingForAdmin(bookings[idx]) });
  });

  // Full Booking & Passport Deletion
  app.delete('/api/admin/bookings/:ref', requireAdmin, (req: Request, res: Response) => {
    const ref = req.params.ref;
    if (!/^TV-2027-\d{4,6}$/.test(ref)) {
      res.status(400).json({ error: 'رقم الطلب غير صالح.' });
      return;
    }
    const bookings = loadBookings();
    const idx = bookings.findIndex((b) => b.ref === ref);
    if (idx === -1) {
      res.status(404).json({ error: 'الطلب غير موجود.' });
      return;
    }
    unlinkPassportSafe(bookings[idx].passport);
    bookings.splice(idx, 1);
    saveBookings(bookings);
    res.json({ deleted: true, ref });
  });

  // ── Vite Dev Middleware / Production Static Assets ──
  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[THORIYA VOYAGES] Server listening on http://localhost:${PORT}`);
  });
}

startServer();
