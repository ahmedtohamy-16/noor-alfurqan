import { useState,useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { accountCountry } from '@/lib/admin.functions';
import { countryCodes,countryName } from '@/lib/adminRules';
import { useAuth } from '@/hooks/useAuth';
import { Picker } from './shared';
import { Button } from '@/components/ui/button';
import { Globe,Save } from 'lucide-react';
import { toast } from 'sonner';
export default function CountryPreference(){const {user,userProfile,refreshProfile}=useAuth();const [country,setCountry]=useState('');useEffect(()=>setCountry(userProfile?.countryCode??''),[userProfile?.countryCode]);const fn=useServerFn(accountCountry);const action=useMutation({mutationFn:fn,onSuccess:()=>{void refreshProfile();toast.success('تم حفظ دولة الحساب');},onError:()=>toast.error('تعذّر حفظ الدولة')});if(!user)return null;return <section className="space-y-4 border-y border-border py-5"><h2 className="font-bold flex gap-2"><Globe className="h-5 w-5 text-primary"/>دولة الحساب</h2><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><Picker label="دولة الحساب" value={country} onChange={setCountry} options={Object.fromEntries(countryCodes.map(c=>[c,countryName(c)]))}/><Button disabled={action.isPending||!country||country===userProfile?.countryCode} onClick={()=>action.mutate({data:country})} className="gap-2"><Save className="h-4 w-4"/>حفظ الدولة</Button></div></section>;}
