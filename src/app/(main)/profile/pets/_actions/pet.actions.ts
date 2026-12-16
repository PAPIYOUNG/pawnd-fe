'use server';

import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import {
  createPet,
  updatePet,
  deletePet,
  deletePetImage,
  getPetById,
  setPetProfileImage,
  uploadPetImages,
  generatePetQrCode,
  deactivatePetQrCode,
} from '@/services/pet.service';
import { CreatePetDto, PetProfile, PetQrCode } from '@/types/pet';


/**
 * ผลลัพธ์จากการประมวลผล Server Action
 */
export interface ActionResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Server Action: สร้างโปรไฟล์สัตว์เลี้ยงใหม่
 * - เรียกใช้ createPet() จาก pet.service เพื่อส่งข้อมูลไปยัง Backend
 * - สั่ง revalidatePath เพื่ออัปเดตแคชของหน้า /profile/pets และ /dashboard ทันที
 *
 * @param payload - ข้อมูลสัตว์เลี้ยง (ชื่อ, ประเภท, สายพันธุ์, เพศ, สี, อายุ, ฯลฯ)
 * @returns ผลลัพธ์ ActionResponse พร้อมข้อมูล PetProfile
 */
export async function createPetAction(
  payload: CreatePetDto
): Promise<ActionResponse<PetProfile>> {
  try {
    const pet = await createPet(payload);
    revalidatePath('/profile/pets');
    revalidatePath('/profile');
    revalidatePath('/dashboard');
    return { success: true, data: pet };
  } catch (error) {
    unstable_rethrow(error);
    const message =
      error instanceof Error ? error.message : 'ไม่สามารถสร้างโปรไฟล์สัตว์เลี้ยงได้';
    return { success: false, error: message };
  }
}

/**
 * Server Action: แก้ไขข้อมูลสัตว์เลี้ยงเดิม
 * - เรียกใช้ updatePet() จาก pet.service เพื่ออัปเดตข้อมูลที่ Backend
 * - สั่ง revalidatePath เพื่อให้หน้ารายการสัตว์เลี้ยงแสดงข้อมูลล่าสุด
 *
 * @param id - รหัสสัตว์เลี้ยงที่ต้องการแก้ไข
 * @param payload - ข้อมูลที่ต้องการอัปเดต
 * @returns ผลลัพธ์ ActionResponse พร้อมข้อมูล PetProfile ที่อัปเดตแล้ว
 */
export async function updatePetAction(
  id: string,
  payload: Partial<CreatePetDto>
): Promise<ActionResponse<PetProfile>> {
  try {
    const pet = await updatePet(id, payload as Record<string, unknown>);
    revalidatePath('/profile/pets');
    revalidatePath('/profile');
    revalidatePath('/dashboard');
    return { success: true, data: pet };
  } catch (error) {
    unstable_rethrow(error);
    const message =
      error instanceof Error ? error.message : 'ไม่สามารถอัปเดตข้อมูลสัตว์เลี้ยงได้';
    return { success: false, error: message };
  }
}

/**
 * Server Action: ลบสัตว์เลี้ยง
 * - เรียกใช้ deletePet() จาก pet.service เพื่อลบออกจากฐานข้อมูล Backend
 * - สั่ง revalidatePath เพื่อลบการ์ดสัตว์เลี้ยงออกจากหน้าเว็บทันที
 *
 * @param id - รหัสสัตว์เลี้ยงที่ต้องการลบ
 * @returns ผลลัพธ์ ActionResponse บ่งบอกสถานะความสำเร็จ
 */
export async function deletePetAction(id: string): Promise<ActionResponse<void>> {
  try {
    await deletePet(id);
    revalidatePath('/profile/pets');
    revalidatePath('/profile');
    revalidatePath('/dashboard');
    return { success: true };
  } catch (error) {
    unstable_rethrow(error);
    const message =
      error instanceof Error ? error.message : 'ไม่สามารถลบสัตว์เลี้ยงได้';
    return { success: false, error: message };
  }
}

/** การเปลี่ยนแปลงรูปภาพที่ผู้ใช้ทำในฟอร์ม ส่งไปบันทึกหลังบันทึกข้อมูลสัตว์เลี้ยงแล้ว */
export interface PetImageChanges {
  existingCount: number;
  removedImageIds: string[];
  /** รูปหลักที่เลือกจากรูปเดิม */
  mainImageId?: string;
  /** รูปหลักที่เลือกจากไฟล์ใหม่ (ลำดับใน images ของ FormData) */
  mainFileIndex?: number;
}

const BACKEND_MAX_IMAGES_PER_PET = 3;

/**
 * Server Action: บันทึกรูปภาพสัตว์เลี้ยง (เพิ่ม ลบ และตั้งรูปหลัก)
 * คืนข้อมูลสัตว์เลี้ยงล่าสุดเสมอ แม้บางขั้นตอนไม่สำเร็จ เพื่อให้หน้าจอตรงกับข้อมูลจริง
 */
export async function savePetImagesAction(
  petId: string,
  changes: PetImageChanges,
  formData: FormData,
): Promise<ActionResponse<PetProfile | null>> {
  const files = formData
    .getAll('images')
    .filter((value): value is File => value instanceof File);
  const removeImages = async () => {
    for (const imageId of changes.removedImageIds) {
      await deletePetImage(petId, imageId);
    }
  };
  let error: string | undefined;

  try {
    // อัปโหลดรูปใหม่ก่อนลบรูปเก่า เพื่อไม่ให้รูปเดิมหายเมื่ออัปโหลดไม่สำเร็จ (เว้นแต่จะเกินจำนวนสูงสุด)
    const uploadFirst =
      changes.existingCount + files.length <= BACKEND_MAX_IMAGES_PER_PET;
    if (!uploadFirst) await removeImages();
    const uploaded =
      files.length > 0 ? await uploadPetImages(petId, files) : [];
    if (uploadFirst) await removeImages();

    const mainImageId =
      changes.mainFileIndex === undefined
        ? changes.mainImageId
        : uploaded[changes.mainFileIndex]?.id;
    if (mainImageId) await setPetProfileImage(petId, mainImageId);
  } catch (cause) {
    unstable_rethrow(cause);
    error =
      cause instanceof Error ? cause.message : 'ไม่สามารถบันทึกรูปภาพได้';
  }

  const data = await getPetById(petId);
  revalidatePath('/profile/pets');
  revalidatePath('/profile');
  revalidatePath('/dashboard');
  revalidatePath(`/pets/${petId}/avatar`);
  return { success: !error, data, error };
}

/**
 * Server Action: สร้าง (หรือเปิดใช้งานใหม่) QR Code ประจำตัวสัตว์เลี้ยง
 * - สัตว์เลี้ยงที่เพิ่งสร้างใหม่จะยังไม่มี qrCode จนกว่าผู้ใช้จะกดสร้างเอง
 * - เรียกซ้ำได้เพื่อเปิดใช้งาน QR Code อีกครั้งหลังถูกปิดใช้งาน
 *
 * @param petId - รหัสสัตว์เลี้ยงที่ต้องการสร้าง QR Code
 */
export async function generatePetQrAction(
  petId: string
): Promise<ActionResponse<PetQrCode>> {
  try {
    const qrCode = await generatePetQrCode(petId);
    revalidatePath('/profile/pets');
    revalidatePath('/profile');
    return { success: true, data: qrCode };
  } catch (error) {
    unstable_rethrow(error);
    const message =
      error instanceof Error ? error.message : 'ไม่สามารถสร้าง QR Code ได้';
    return { success: false, error: message };
  }
}

/**
 * Server Action: ปิดใช้งาน QR Code ของสัตว์เลี้ยง
 * - ใช้เมื่อป้ายปลอกคอสูญหายหรือไม่ต้องการให้คนสแกนเข้าถึงโปรไฟล์สาธารณะได้อีก
 *
 * @param petId - รหัสสัตว์เลี้ยงที่ต้องการปิดใช้งาน QR Code
 */
export async function deactivatePetQrAction(
  petId: string
): Promise<ActionResponse<PetQrCode>> {
  try {
    const qrCode = await deactivatePetQrCode(petId);
    revalidatePath('/profile/pets');
    revalidatePath('/profile');
    return { success: true, data: qrCode };
  } catch (error) {
    unstable_rethrow(error);
    const message =
      error instanceof Error ? error.message : 'ไม่สามารถปิดใช้งาน QR Code ได้';
    return { success: false, error: message };
  }
}

