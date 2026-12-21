/** Pure logic for the hero slider, kept apart from React so it can be tested. */
export const nextIndex = (i: number, n: number) => (n <= 0 ? 0 : (i + 1) % n);
export const prevIndex = (i: number, n: number) => (n <= 0 ? 0 : (i - 1 + n) % n);

export interface AutoplayState { reducedMotion: boolean; hovered: boolean; focused: boolean; tabHidden: boolean; userPaused: boolean; slides: number }

/** Auto-advance only when nothing asks it to stop. */
export const shouldAutoplay = (s: AutoplayState) =>
  s.slides > 1 && !s.reducedMotion && !s.hovered && !s.focused && !s.tabHidden && !s.userPaused;
