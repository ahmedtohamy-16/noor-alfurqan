import { describe,it,expect } from 'vitest';
import { DEFAULT_OFFERING,canSubscribe,discountedPrice,displayedSections,offeringSchema } from './offeringRules';
describe('admin offering controls',()=>{
 it('keeps Pro hidden with no announced benefits initially',()=>{expect(DEFAULT_OFFERING.pro_visible).toBe(false);expect(DEFAULT_OFFERING.pro_features).toEqual([]);});
 it('never enables subscription by publishing the offer',()=>{expect(canSubscribe({...DEFAULT_OFFERING,pro_visible:true,pro_features:['quran_ai']})).toBe(false);});
 it('applies the chosen discount to both prices',()=>{expect(discountedPrice(150,20)).toBe(120);expect(discountedPrice(1500,20)).toBe(1200);});
 it('keeps only selected shortcuts and allows hiding all',()=>{const sections=[{link:'/quran'},{link:'/hadith'}];expect(displayedSections(sections,{...DEFAULT_OFFERING,home_sections:['/hadith']})).toEqual([{link:'/hadith'}]);expect(displayedSections(sections,{...DEFAULT_OFFERING,home_sections:[]})).toEqual([]);});
 it('rejects invalid prices, discounts and unknown feature ids',()=>{for(const patch of [{monthly_price:-1},{yearly_price:NaN},{discount_percent:101},{discount_percent:1.5},{pro_features:['unknown']},{home_sections:['/unknown']}])expect(offeringSchema.safeParse({...DEFAULT_OFFERING,...patch}).success).toBe(false);});
 it('accepts zero prices and a 100 percent discount without opening payment',()=>{const settings=offeringSchema.parse({...DEFAULT_OFFERING,monthly_price:0,discount_percent:100});expect(discountedPrice(settings.yearly_price,100)).toBe(0);expect(canSubscribe(settings)).toBe(false);});
});
