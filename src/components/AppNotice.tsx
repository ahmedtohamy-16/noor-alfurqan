import { CheckCircle2, Download, Volume2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from './ui/button';

type Notice = { title: string; description: string; kind?: 'audio' | 'download' | 'success'; action?: { label: string; onClick: () => void }; duration?: number; id?: string };
export function showAppNotice({ title, description, kind = 'success', action, duration = 6000, id }: Notice) {
  const Icon = kind === 'audio' ? Volume2 : kind === 'download' ? Download : CheckCircle2;
  return toast.custom(t => <div dir="rtl" role="status" className="arabic-ui w-full rounded-xl border border-primary/25 bg-card p-4 text-card-foreground shadow-xl">
    <div className="flex items-start gap-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
      <div className="min-w-0 flex-1"><p className="text-sm font-bold leading-6">{title}</p><p className="mt-1 text-xs leading-6 text-muted-foreground">{description}</p>
        {action && <Button size="sm" variant="outline" className="mt-3 gap-2" onClick={() => { action.onClick(); toast.dismiss(t); }}>{action.label}</Button>}
      </div>
      <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" aria-label="إغلاق التنبيه" onClick={() => toast.dismiss(t)}><X className="h-4 w-4" /></Button>
    </div>
  </div>, { duration, ...(id ? { id } : {}) });
}