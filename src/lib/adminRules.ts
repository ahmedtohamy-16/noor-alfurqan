import { z } from 'zod';
export const staffRoles = ['admin', 'support_agent', 'moderator', 'user'] as const;
export type StaffRole = typeof staffRoles[number];
export const roleLabels: Record<StaffRole, string> = { admin: 'مسؤول عام', support_agent: 'دعم فني', moderator: 'مشرف محتوى', user: 'مستخدم' };
export const ticketLabels: Record<string, string> = { open: 'جديدة', in_progress: 'قيد المتابعة', resolved: 'تم الحل' };
export const categoryLabels: Record<string, string> = { technical: 'مشكلة تقنية', account: 'الحساب', audio: 'الصوتيات', report: 'إبلاغ عن محتوى', suggestion: 'اقتراح', other: 'استفسار' };
export function blockedNow(blocked: boolean, until: string | null, now = Date.now()) { return blocked && (!until || Date.parse(until) > now); }
export function canUseSupport(roles: readonly string[]) { return roles.includes('admin') || roles.includes('support_agent'); }
export function canManageUsers(roles: readonly string[]) { return roles.includes('admin'); }
export function banUntil(duration: string, custom = '', now = Date.now()): string | null {
  if (duration === 'permanent') return null;
  if (duration === 'custom') { const time = Date.parse(custom); if (!Number.isFinite(time) || time <= now) throw new Error('اختر موعدًا في المستقبل'); return new Date(time).toISOString(); }
  const days: Record<string, number> = { '24h': 1, '3d': 3, '7d': 7, '30d': 30 };
  const day = days[duration]; if (!day) throw new Error('مدة غير صحيحة'); return new Date(now + day * 86400000).toISOString();
}
export function safeInternalLink(link: string) { return !link || (/^\/[a-z0-9/_?=&%-]*$/.test(link) && !link.startsWith('//') && !/^\/(admin|auth|user-management)/.test(link)); }
export const actionSchema = z.object({ action: z.enum(['ban','unban','role','broadcast','banner']), payload: z.record(z.union([z.string().max(4000),z.boolean(),z.null()])) });
export const supportSchema = z.object({ action: z.enum(['create','reply','seen','status']), payload: z.record(z.string().max(4000)) });
export interface ConsoleUser { id: string; username: string; display_name: string | null; email: string; created_at: string; country_code: string | null; role: StaffRole; blocked: boolean; pro: boolean; blocked_until: string | null; block_reason: string | null }
export interface Ticket { id: string; user_id: string; subject: string; category: string; status: string; updated_at: string; user_seen_at: string; staff_seen_at: string }
export interface TicketMessage { id: string; ticket_id: string; sender_id: string; is_staff: boolean; body: string; attachment_path: string | null; created_at: string }
export interface Broadcast { id: string; title: string; body: string; audience: string; country_code: string | null; recipient_count: number; link: string | null; created_at: string }
export interface Banner { id: string; body: string; link: string | null; active: boolean }
export interface Overview { users: number; blocked: number; tickets: number; broadcasts: number; views: number; countries: {country: string; count: number}[]; pages: {page_path: string; page_title: string; views: number}[]; daily: {day: string; views: number}[] }
export const countryCodes = ('AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW').split(' ');
export const countryName = (code: string | null) => code && code !== 'unknown' ? new Intl.DisplayNames(['ar'], { type: 'region' }).of(code) ?? code : 'غير محددة';
export const dateLabel = (value: string) => new Date(value).toLocaleString('ar-EG', {dateStyle:'medium',timeStyle:'short'});
