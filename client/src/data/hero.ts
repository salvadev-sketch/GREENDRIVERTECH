/** Hero slider content. To change the pictures: replace client/public/hero/hero-1..6 (keep the file names or edit `src`) and edit the text here. The six files are placeholders until the owner supplies real images. */
export interface HeroSlide { src: string; alt: string; caption?: string }

export const HERO_INTERVAL_MS = 3000;
export const HERO_FADE_MS = 500;

export const heroSlides: HeroSlide[] = [1, 2, 3, 4, 5, 6].map((n) => ({
  src: `/hero/hero-${n}.svg`,
  alt: `Placeholder hero image ${n} of 6`,
}));
