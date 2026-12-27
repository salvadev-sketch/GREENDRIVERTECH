/** Hero slider content. To change the pictures: replace client/public/hero/hero-1..6 (keep the file names or edit `src`) and edit the text here. Photos supplied by the owner. */
export interface HeroSlide { src: string; alt: string; caption?: string; position?: string }

export const HERO_INTERVAL_MS = 3000;
export const HERO_FADE_MS = 500;

export const heroSlides: HeroSlide[] = [
  "Team members in a discussion around a table",
  "A team briefing next to an electric vehicle components board",
  "Technicians working on drive unit parts",
  "Close-up of an electric drive unit",
  "Technicians working together on a component",
  "A group of technicians around a drive unit",
].map((alt, i) => ({ src: `/hero/hero-${i + 1}.jpg`, alt, position: `center ${[40, 45, 30, 50, 75, 70][i]}%` }));
