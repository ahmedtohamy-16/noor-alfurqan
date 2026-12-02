interface ImagePointer { url: string; }
const images = import.meta.glob<ImagePointer>('../assets/surah-og/*.jpg.asset.json', { eager: true, import: 'default' });
export function surahImage(number: number) { return images[`../assets/surah-og/surah-${number}.jpg.asset.json`]?.url; }
