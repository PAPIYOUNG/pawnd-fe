import { NextRequest, NextResponse } from 'next/server';

import { signOut } from '@/auth';
import { IS_DEMO } from '@/lib/demo';

/**
 * ล้าง session ที่ Backend ไม่ยอมรับแล้ว (demo ครบ 24 ชั่วโมง) ก่อนพากลับไปหน้า Login
 * ถ้าไม่ล้าง cookie ตัว middleware จะพา /login กลับไป /dashboard วนไม่จบ
 */
export async function GET(request: NextRequest) {
  if (!IS_DEMO) return new NextResponse(null, { status: 404 });

  await signOut({ redirect: false });
  return NextResponse.redirect(new URL('/login?expired=1', request.url));
}
