import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { consoleAction, supportAction } from '@/lib/admin.functions';
import { toast } from 'sonner';
export function useConsoleAction() {const fn=useServerFn(consoleAction);const qc=useQueryClient();return useMutation({mutationFn:fn,onSuccess:()=>{void qc.invalidateQueries({queryKey:['console']});void qc.invalidateQueries({queryKey:['official-inbox']});void qc.invalidateQueries({queryKey:['announcements']});},onError:(e)=>toast.error(e.message||'تعذّر تنفيذ العملية')});}
export function useSupportAction() {const fn=useServerFn(supportAction);const qc=useQueryClient();return useMutation({mutationFn:fn,onSuccess:(_result,variables)=>{if(variables.data.action==='seen'){void qc.invalidateQueries({queryKey:['support','unread']});return;}void qc.invalidateQueries({queryKey:['support']});},onError:(e)=>toast.error(e.message||'تعذّر إرسال الرسالة')});}
