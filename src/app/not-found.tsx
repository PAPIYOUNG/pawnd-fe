import Link from 'next/link';
import { PawPrint } from 'lucide-react';

import { buttonVariants } from '@/components/ui/button';

/** หน้า 404 กลาง ใช้กับ URL ที่ไม่มีอยู่และหน้าที่ปิดใช้งานในโหมด Demo */
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
      <PawPrint className="size-10 text-primary" />
      <h1 className="text-2xl font-bold text-foreground">ไม่พบหน้านี้</h1>
      <p className="max-w-sm text-sm text-muted-foreground">
        หน้านี้ไม่มีอยู่ หรือยังไม่เปิดให้ใช้งาน
      </p>
      <Link href="/" className={buttonVariants({ className: 'mt-3' })}>
        กลับหน้าแรก
      </Link>
    </main>
  );
}
