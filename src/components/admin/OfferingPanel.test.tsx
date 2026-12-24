import { render,screen,fireEvent,waitFor,cleanup } from '@testing-library/react';
import { QueryClient,QueryClientProvider } from '@tanstack/react-query';
import { afterEach,describe,it,expect,vi } from 'vitest';
import { DEFAULT_OFFERING } from '@/lib/offeringRules';
const save=vi.hoisted(()=>vi.fn(async(_input:unknown)=>true));
vi.mock('@tanstack/react-start',()=>({useServerFn:()=>save}));
vi.mock('@/lib/offering.functions',()=>({saveOfferingSettings:save}));
vi.mock('@/hooks/useOfferingSettings',()=>({useOfferingSettings:()=>({})}));
import { OfferingEditor } from './OfferingPanel';
afterEach(()=>{cleanup();save.mockClear();});
function show(mode:'features'|'pro'){render(<QueryClientProvider client={new QueryClient()}><OfferingEditor initial={DEFAULT_OFFERING} mode={mode}/></QueryClientProvider>);}
describe('offering editor',()=>{
 it('saves chosen shortcuts without changing other settings',async()=>{show('features');fireEvent.click(screen.getByRole('switch',{name:'إظهار القرآن في الرئيسية'}));fireEvent.click(screen.getByRole('button',{name:'حفظ التغييرات'}));await waitFor(()=>expect(save).toHaveBeenCalled());expect(save.mock.calls[0]?.[0]).toEqual({data:{...DEFAULT_OFFERING,home_sections:DEFAULT_OFFERING.home_sections.filter(v=>v!=='/quran')}});});
 it('saves offer visibility, chosen benefits and discounted prices while purchase stays closed',async()=>{show('pro');fireEvent.click(screen.getByRole('switch',{name:'إظهار برو للمستخدمين'}));fireEvent.click(screen.getByRole('switch',{name:'عرض ميزة البحث القرآني الذكي'}));fireEvent.change(screen.getByLabelText('السعر الشهري'),{target:{value:'200'}});fireEvent.change(screen.getByLabelText('نسبة الخصم ٪'),{target:{value:'20'}});expect(screen.getByRole('button',{name:'الاشتراك مغلق حاليًا'})).toBeDisabled();fireEvent.click(screen.getByRole('button',{name:'حفظ التغييرات'}));await waitFor(()=>expect(save).toHaveBeenCalled());expect(save.mock.calls[0]?.[0]).toEqual({data:{...DEFAULT_OFFERING,pro_visible:true,monthly_price:200,discount_percent:20,pro_features:['quran_ai']}});});
});
