/**
 * ค่ากลางของโหมด Public Demo
 * ฝั่ง Frontend ใช้เพื่อซ่อน/อธิบายฟีเจอร์เท่านั้น การบังคับใช้จริงอยู่ที่ Backend (DEMO_MODE)
 */
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === 'true';

/** ขนาดรูปสูงสุดต่อไฟล์ */
export const MAX_IMAGE_MB = IS_DEMO ? 2 : 5;
export const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;

/** Vercel จำกัด request body ที่ 4.5 MB จึงต้องจำกัดขนาดรวมของรูปในหนึ่งครั้งด้วย */
export const MAX_TOTAL_IMAGE_BYTES = IS_DEMO ? 4 * 1024 * 1024 : Infinity;
export const MAX_TOTAL_IMAGE_MESSAGE =
  'รูปทั้งหมดรวมกันต้องมีขนาดไม่เกิน 4 MB ในโหมด Demo';

export const MAX_PETS = IS_DEMO ? 2 : 3;

export const AI_IMAGE_GENERATION_DISABLED_MESSAGE =
  'AI Image Generation is disabled in the public demo.';

/** หน้าที่ยังไม่สมบูรณ์หรือปิดใช้งานใน Demo (โค้ดเดิมยังอยู่ครบสำหรับพัฒนาต่อ) */
const UNAVAILABLE_PATHS = [
  '/community',
  '/admin',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/matches',
  '/posts/ai-matched',
];

export function isUnavailableInDemo(pathname: string): boolean {
  return (
    IS_DEMO &&
    UNAVAILABLE_PATHS.some(
      (path) => pathname === path || pathname.startsWith(`${path}/`),
    )
  );
}

/** รับเฉพาะ path ภายในเว็บ ป้องกัน open redirect จาก callbackUrl */
export function getSafeCallbackPath(value: string | null): string {
  return value && /^\/(?![/\\])/.test(value) ? value : '/dashboard';
}
