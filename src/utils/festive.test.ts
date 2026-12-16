import test from "node:test";
import assert from "node:assert/strict";
import {
  createSnowflakes,
  generateGarlandLayout,
  getFestivePreference,
  getSnowflakeCount,
  setFestivePreference,
  stepSnowflakes,
  type StorageLike,
} from "./festive";

test("getSnowflakeCount scales gently by viewport and respects reducedMotion", () => {
  assert.equal(getSnowflakeCount(1440, true), 0);
  assert.equal(getSnowflakeCount(390, true), 0);
  assert.equal(getSnowflakeCount(0, false), 0);

  const mobileCount = getSnowflakeCount(390, false);
  const tabletCount = getSnowflakeCount(768, false);
  const desktopCount = getSnowflakeCount(1440, false);

  assert.ok(mobileCount > 0 && mobileCount <= 36, "mobile count should stay lightweight");
  assert.ok(tabletCount > mobileCount && tabletCount <= 56, "tablet count should scale modestly");
  assert.ok(desktopCount > tabletCount && desktopCount <= 80, "desktop count should stay non-intrusive");
});

test("createSnowflakes produces deterministic, bounded particles", () => {
  const first = createSnowflakes(25, 1440, 900, 12345);
  const second = createSnowflakes(25, 1440, 900, 12345);

  assert.equal(first.length, 25);
  assert.deepEqual(first, second);

  for (const flake of first) {
    assert.ok(flake.x >= 0 && flake.x <= 1440);
    assert.ok(flake.y >= 0 && flake.y <= 900);
    assert.ok(flake.radius >= 1.5 && flake.radius <= 8);
    assert.ok(flake.opacity >= 0.4 && flake.opacity <= 0.95);
    assert.ok(flake.speedY > 0);
  }
});

test("stepSnowflakes advances particles, clamps large dt, and wraps around viewport", () => {
  const flakes = createSnowflakes(5, 1000, 600, 42);
  flakes[0].x = 500;
  flakes[0].y = 598;
  flakes[0].speedY = 40;

  // Simulate huge delta time (e.g. tab wake-up) — clamped to 0.05s
  stepSnowflakes(flakes, 5.0, 1000, 600, 1.0);
  assert.ok(flakes[0].y <= 602, "dt should be clamped so flakes never teleport");

  // Push past bottom margin so wrap triggers
  flakes[0].y = 615;
  stepSnowflakes(flakes, 0.05, 1000, 600, 1.05);
  assert.ok(flakes[0].y < 0, "flake past bottom margin wraps to top");
  assert.ok(flakes[0].x >= 0 && flakes[0].x <= 1000, "wrapped flake stays within viewport width");
});

test("generateGarlandLayout computes slim catenary swags and evenly distributed bulbs", () => {
  const desktop = generateGarlandLayout(1440);
  assert.equal(desktop.width, 1440);
  assert.ok(desktop.height <= 26, "desktop garland height must stay slim");
  assert.ok(desktop.swags.length >= 5);
  assert.ok(desktop.bulbs.length >= 25 && desktop.bulbs.length <= 45);

  for (const bulb of desktop.bulbs) {
    assert.ok(bulb.x > 0 && bulb.x < desktop.width);
    assert.ok(bulb.y >= 0 && bulb.y <= desktop.height);
    assert.ok(bulb.durationSec >= 3.0, "twinkle cycle should be calm and non-strobing");
  }

  const mobile = generateGarlandLayout(390);
  assert.equal(mobile.width, 390);
  assert.ok(mobile.height <= 22, "mobile garland height must be extra slim");
  assert.ok(mobile.bulbs.length >= 8 && mobile.bulbs.length <= 16);
});

test("festive preference defaults to true and persists toggle cleanly", () => {
  const map = new Map<string, string>();
  const mockStorage: StorageLike = {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
  };

  assert.equal(getFestivePreference(mockStorage), true);
  setFestivePreference(mockStorage, false);
  assert.equal(getFestivePreference(mockStorage), false);
  setFestivePreference(mockStorage, true);
  assert.equal(getFestivePreference(mockStorage), true);
  assert.equal(getFestivePreference(null), true);
});
