import assert from "node:assert/strict";
import { test } from "node:test";
import { nextIndex, prevIndex, shouldAutoplay } from "./heroTiming.js";

test("slides loop in both directions", () => {
  assert.equal(nextIndex(0, 6), 1);
  assert.equal(nextIndex(5, 6), 0);
  assert.equal(prevIndex(0, 6), 5);
  assert.equal(prevIndex(3, 6), 2);
  assert.equal(nextIndex(0, 0), 0);
});

const base = { reducedMotion: false, hovered: false, focused: false, tabHidden: false, userPaused: false, slides: 6 };

test("autoplay runs only when nothing stops it", () => {
  assert.equal(shouldAutoplay(base), true);
  assert.equal(shouldAutoplay({ ...base, reducedMotion: true }), false);
  assert.equal(shouldAutoplay({ ...base, hovered: true }), false);
  assert.equal(shouldAutoplay({ ...base, focused: true }), false);
  assert.equal(shouldAutoplay({ ...base, tabHidden: true }), false);
  assert.equal(shouldAutoplay({ ...base, userPaused: true }), false);
  assert.equal(shouldAutoplay({ ...base, slides: 1 }), false);
});
