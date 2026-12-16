import { Info } from 'lucide-react';
import { unstable_rethrow } from 'next/navigation';

import { authFetch } from '@/lib/api/auth-fetch';
import { IS_AI_ANALYSIS_ENABLED, IS_DEMO, MAX_IMAGE_MB } from '@/lib/demo';

interface Usage {
  used: number;
  limit: number;
}

interface DemoUsageResponse {
  expiresAt: string | null;
  usage: Record<'posts' | 'pets' | 'uploads' | 'chatMessages' | 'ai', Usage>;
}

const USAGE_LABELS = [
  ['posts', 'ประกาศหาย + พบ'],
  ['pets', 'โปรไฟล์สัตว์เลี้ยง'],
  ['uploads', 'อัปโหลดรูป (รวมเปลี่ยนรูป)'],
  ...(IS_AI_ANALYSIS_ENABLED ? ([['ai', 'วิเคราะห์ภาพ AI']] as const) : []),
  ['chatMessages', 'ข้อความแชท'],
] as const;

/**
 * DemoUsageNotice (Server Component)
 * - แสดงโควต้าที่ใช้ไปของ demo session และเวลาที่ข้อมูลจะถูกลบ
 * - ไม่แสดงอะไรเมื่อไม่ได้เปิดโหมด Demo หรือดึงข้อมูลไม่สำเร็จ
 */
export async function DemoUsageNotice() {
  if (!IS_DEMO) return null;

  let data: DemoUsageResponse;
  try {
    data = await authFetch<DemoUsageResponse>('/demo/usage');
  } catch (error) {
    unstable_rethrow(error);
    return null;
  }

  const expiresAt =
    data.expiresAt &&
    new Date(data.expiresAt).toLocaleString('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Bangkok',
    });

  return (
    <section
      aria-label="โควต้าการใช้งาน Demo"
      className="rounded-2xl border border-primary/30 bg-primary/5 p-4 text-sm"
    >
      <p className="flex items-center gap-2 font-semibold text-foreground">
        <Info className="size-4 shrink-0 text-primary" />
        โหมด Demo
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {USAGE_LABELS.map(([key, label]) => {
          const { used, limit } = data.usage[key];
          return (
            <li
              key={key}
              className="rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground"
            >
              {label}{' '}
              <strong className="text-foreground">
                {used}/{limit}
              </strong>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        รูปละไม่เกิน {MAX_IMAGE_MB} MB · การลบไม่คืนโควต้า ·
        ประกาศที่คุณสร้างเห็นได้จากแดชบอร์ดหรือลิงก์โดยตรงเท่านั้น
        {expiresAt && ` · ข้อมูลของคุณจะถูกลบอัตโนมัติ ${expiresAt} น.`}
      </p>
    </section>
  );
}
