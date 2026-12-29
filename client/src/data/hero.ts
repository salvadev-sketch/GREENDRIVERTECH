/** Hero slider content. To change the pictures: replace client/public/hero/hero-1..6 (keep the file names or edit `src`) and edit the text here. Photos supplied by the owner. */
export interface HeroSlide { src: string; alt: string; caption?: string; position?: string }

export const HERO_INTERVAL_MS = 3000;
export const HERO_FADE_MS = 500;

export const heroSlides: HeroSlide[] = Array.from({ length: 6 }, (_, i) => ({
  src: `/hero/hero-${i + 1}.jpg`,
  alt: "Group photo of the Green Drive Tech team",
  position: "center 55%",
}));
