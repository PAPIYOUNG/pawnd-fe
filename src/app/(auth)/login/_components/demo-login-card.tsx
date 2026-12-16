'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { Loader2, PawPrint } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { getSafeCallbackPath } from '@/lib/demo';
import type { LoginTokensResponse } from '@/types/auth';

const DEMO_RULES = [
  'ประกาศหายและพบรวมกันได้ 4 รายการ และโปรไฟล์สัตว์เลี้ยง 2 ตัว',
  'อัปโหลดรูปได้รวม 2 รูป (รวมการเปลี่ยนรูป) รูปละไม่เกิน 2 MB',
  'ข้อมูลที่คุณสร้างแยกจากผู้ใช้อื่นและถูกลบอัตโนมัติใน 24 ชั่วโมง',
  'ข้อมูลตัวอย่างของระบบดูได้ แต่แก้ไขหรือลบไม่ได้',
];

/**
 * DemoLoginCard (Client Component)
 * - แทนฟอร์ม login เดิมในโหมด Demo: กดปุ่มเดียวได้บัญชีชั่วคราวสิทธิ์ผู้ใช้ทั่วไป
 * - เรียก Backend จาก Browser โดยตรง เพื่อให้ rate limit แยกตาม IP จริงของผู้เข้าชม
 */
export function DemoLoginCard() {
  const searchParams = useSearchParams();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStart = async () => {
    setIsPending(true);
    setError(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAWND_API_URL}/auth/demo`,
        { method: 'POST' },
      );
      const body = (await response.json()) as {
        data?: LoginTokensResponse;
        message?: string;
      };
      if (!response.ok || !body.data) {
        throw new Error(body.message);
      }

      const { accessToken, refreshToken, user } = body.data;
      const result = await signIn('credentials', {
        accessToken,
        refreshToken,
        user: JSON.stringify(user),
        redirect: false,
      });
      if (result?.error) throw new Error();

      window.location.assign(
        getSafeCallbackPath(searchParams.get('callbackUrl')),
      );
    } catch (cause) {
      // fetch ที่เชื่อมต่อไม่ได้จะ throw TypeError ซึ่งข้อความไม่เหมาะกับผู้ใช้
      const message =
        cause instanceof Error && !(cause instanceof TypeError)
          ? cause.message
          : '';
      setError(message || 'เริ่ม Demo ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      setIsPending(false);
    }
  };

  return (
    <div className="flex w-full flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          ทดลองใช้งาน PAWND
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          เข้าใช้บัญชี Demo ได้ทันที ไม่ต้องสมัครสมาชิกหรือกรอกข้อมูลส่วนตัว
        </p>
      </div>

      {searchParams.get('expired') && !error && (
        <p className="rounded-xl bg-primary/10 px-3 py-2 text-sm text-primary">
          Demo session เดิมหมดอายุแล้ว เริ่มใหม่ได้เลย
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          {error}
        </p>
      )}

      <ul className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
        {DEMO_RULES.map((rule) => (
          <li key={rule} className="flex gap-2">
            <PawPrint className="mt-0.5 size-4 shrink-0 text-primary" />
            <span>{rule}</span>
          </li>
        ))}
      </ul>

      <Button
        type="button"
        size="lg"
        className="w-full"
        disabled={isPending}
        onClick={handleStart}
      >
        {isPending && <Loader2 className="size-4 animate-spin" />}
        {isPending ? 'กำลังเตรียม Demo...' : 'เข้าใช้งานด้วยบัญชี Demo'}
      </Button>

      <Link
        href="/"
        className="text-center text-sm text-muted-foreground hover:text-foreground"
      >
        ดูเว็บไซต์โดยไม่เข้าสู่ระบบ
      </Link>
    </div>
  );
}
