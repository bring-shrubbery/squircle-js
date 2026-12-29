import assert from "node:assert/strict";
import test from "node:test";
import { monitorPage } from "../apps/web/components/monitor-page.ts";

test("active time pauses, milestones deduplicate, and navigation cleans up", () => {
  const events = [];
  let now = 0;
  let top = 0;
  let tick;
  const path = "/blog/test";
  globalThis.location = { pathname: path };
  globalThis.performance = { now: () => now };
  globalThis.window = Object.assign(new EventTarget(), {
    innerHeight: 500,
    umami: {
      track: (name) => {
        events.push(name);
      },
    },
    setInterval(callback) {
      tick = callback;
      return 1;
    },
    clearInterval() {
      tick = undefined;
    },
  });
  globalThis.document = Object.assign(new EventTarget(), {
    hidden: false,
    hasFocus: () => true,
    querySelector: () => ({
      innerText: "word ".repeat(220),
      getBoundingClientRect: () => ({ top, height: 2000 }),
    }),
  });
  function advance(seconds) {
    for (let i = 0; i < seconds; i++) {
      now += 1000;
      tick();
    }
  }
  const stop = monitorPage(path);
  assert.deepEqual(events, ["read-start", "read-depth-25"]);
  advance(90);
  assert.deepEqual(events.slice(2), ["read-active-10", "read-active-30"]);
  document.hidden = true;
  document.dispatchEvent(new Event("visibilitychange"));
  advance(50);
  document.hidden = false;
  document.dispatchEvent(new Event("visibilitychange"));
  top = -1500;
  advance(29);
  assert.ok(!events.includes("read-complete"));
  advance(1);
  assert.ok(events.includes("read-active-60"));
  assert.ok(events.includes("read-complete"));
  for (const mark of [50, 75, 90, 100]) {
    assert.ok(events.includes(`read-depth-${mark}`));
  }
  document.dispatchEvent(new Event("code-copied"));
  document.dispatchEvent(new Event("code-copied"));
  assert.equal(new Set(events).size, events.length);
  stop();
  assert.equal(tick, undefined);
  window.umami = undefined;
  monitorPage(path)();
});
