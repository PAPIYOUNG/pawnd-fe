import { redirect } from 'next/navigation';

import { apiFetch, ApiFetchOption } from '@/lib/api/api-fetch';
import { ApiError } from '@/lib/api/api-error';
import { IS_DEMO } from '@/lib/demo';
import { auth } from '@/auth';

export async function authFetch<T>(
  path: string,
  options: Omit<ApiFetchOption, 'token'> = {},
): Promise<T> {
  const session = await auth();

  if (!session) {
    redirect('/login');
  }

  // refresh accessToken ไม่สำเร็จ (refreshToken หมดอายุ/ถูกเพิกถอน) -> ต้อง login ใหม่
  if (session.error === 'RefreshAccessTokenError') {
    redirect('/login');
  }

  try {
    return await apiFetch<T>(path, {
      ...options,
      token: session.accessToken,
    });
  } catch (error) {
    // demo session ถูกลบตามอายุแล้ว ต้องล้าง cookie ก่อนกลับไปหน้า login
    if (IS_DEMO && error instanceof ApiError && error.statusCode === 401) {
      redirect('/api/demo/reset');
    }
    throw error;
  }
}
