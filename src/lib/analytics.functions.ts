import { createServerFn } from '@tanstack/react-start';
import { getRequestHeader,getRequestIP } from '@tanstack/react-start/server';
import { z } from 'zod';
import { trackedPage } from './analyticsRules';
export const recordPageView = createServerFn({method:'POST'}).inputValidator(z.object({path:z.string().max(100),title:z.string().max(150)})).handler(async({data})=>{
 if(!trackedPage(data.path))return false;
 const ip=getRequestHeader('cf-connecting-ip')??getRequestIP();const salt=process.env['SUPABASE_SERVICE_ROLE_KEY'];
 if(!ip||!salt)return false;
 // A daily salted bucket bounds anonymous traffic. Never persist or return raw IPs, keys or hashes.
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(`${salt}:${new Date().toISOString().slice(0,10)}:${ip}`));
 const hex=Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,32);
 const session_id=`${hex.slice(0,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}-${hex.slice(16,20)}-${hex.slice(20)}`;
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const r=await supabaseAdmin.rpc('record_public_view',{session_id,page_path:data.path,page_title:data.title});return !r.error;
});
