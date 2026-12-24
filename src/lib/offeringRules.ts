import { z } from 'zod';
export const HOME_SECTION_OPTIONS = [
 ['/quran','القرآن'],['/prayer-times','الصلاة'],['/azkar','الأذكار'],['/tasbih','السبحة'],['/hadith','الأحاديث'],['/prophet-stories','قصص الأنبياء'],['/asma-ul-husna','أسماء الله'],['/downloads','التنزيلات'],['/daily-wird','الورد اليومي'],['/favorites','المفضلة'],['/ruqyah','الرقية الشرعية'],['/khatmah','الختمات'],['/memorization','الحفظ'],['/lessons','الدروس'],['/reading-stats','إحصائياتي'],['/notification-settings','التنبيهات'],
] as const;
export const PRO_FEATURE_IDS = ['quran_ai','memorization','smart_plans','weak_points','smart_reminders','flashcards','tap_meaning','adaptive_review','recitation','backup','sync','history','export_pdf','download_audio','playlists','repeat_ayah','playback_speed','sleep_timer','advanced_stats','achievements','supporter_badge','private_groups','group_wird','group_khatmah','export_images','prayer_image','notes','journal','spiritual_journey'] as const;
export const offeringSchema = z.object({
 pro_visible:z.boolean(), monthly_price:z.number().finite().min(0).max(100000), yearly_price:z.number().finite().min(0).max(100000), discount_percent:z.number().int().min(0).max(100),
 home_sections:z.array(z.string().refine(v=>HOME_SECTION_OPTIONS.some(([path])=>path===v))).max(16),
 pro_features:z.array(z.enum(PRO_FEATURE_IDS)).max(PRO_FEATURE_IDS.length),
}).strict();
export type OfferingSettings = z.infer<typeof offeringSchema>;
export const DEFAULT_OFFERING: OfferingSettings = {pro_visible:false,monthly_price:150,yearly_price:1500,discount_percent:0,home_sections:HOME_SECTION_OPTIONS.map(([path])=>path),pro_features:[]};
export function discountedPrice(price:number,discount:number){return Math.round(price*(100-discount))/100;}
// No checkout exists yet: publishing the offer must never activate payment.
export function canSubscribe(_settings:OfferingSettings){return false;}
export function displayedSections<T extends {link:string}>(items:T[],settings:OfferingSettings){return items.filter(item=>settings.home_sections.includes(item.link));}
