// Run with Node 24. The only DOM is a set of local test doubles.
import assert from "node:assert/strict";
import { test } from "node:test";
import { revealContactLink } from "../src/app/contact-us/contact-focus.ts";

function bounds(top, bottom) {
  return { top, bottom, height: bottom - top };
}

function chrome(top, bottom, { rendered = true, visibility = "visible" } = {}) {
  const box = bounds(top, bottom);
  return {
    visibility,
    getClientRects: () => rendered ? [box] : [],
    getBoundingClientRect: () => box,
  };
}

function checkFocus(t, {
  viewport = 844,
  linkBounds,
  header = chrome(0, 64),
  actions = chrome(777, 844),
  active = true,
  keyboard = true,
  expectedDelta,
}) {
  const link = {
    matches(selector) {
      assert.equal(selector, ":focus-visible");
      return keyboard;
    },
    getBoundingClientRect: () => linkBounds,
  };
  const properties = {
    document: {
      activeElement: active ? link : {},
      documentElement: { clientHeight: viewport },
      querySelector(selector) {
        if (selector === "body > header") return header;
        assert.equal(selector, "[data-mobile-actions]");
        return actions;
      },
    },
    window: { scrollBy: t.mock.fn() },
    getComputedStyle: (element) => ({ visibility: element.visibility }),
  };

  for (const [name, value] of Object.entries(properties)) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, { configurable: true, value });
    t.after(() => {
      if (original) Object.defineProperty(globalThis, name, original);
      else delete globalThis[name];
    });
  }

  revealContactLink(link);

  const calls = properties.window.scrollBy.mock.calls;
  if (expectedDelta === undefined) {
    assert.equal(calls.length, 0);
    return;
  }
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0].arguments, [{ top: expectedDelta, behavior: "instant" }]);
}

test("390x844 SMS link clears the sticky bar and has room for its outline", (t) => {
  // The old route left the bottom 29px under the bar.
  checkFocus(t, { linkBounds: bounds(762, 806), expectedDelta: 37 });
});

test("320x568 hero audit link clears the sticky bar and has room for its outline", (t) => {
  checkFocus(t, {
    viewport: 568,
    actions: chrome(501, 568),
    linkBounds: bounds(468, 520),
    expectedDelta: 27,
  });
});

test("reverse Tab clears the measured header with fractional bounds", (t) => {
  checkFocus(t, {
    header: chrome(0, 78.5),
    linkBounds: bounds(68.75, 120.75),
    expectedDelta: -18,
  });
});

test("a wrapped inline link clears the bar from its last line", (t) => {
  checkFocus(t, { linkBounds: bounds(745.5, 790.75), expectedDelta: 22 });
});

test("a link with room for the full outline needs no scroll", (t) => {
  checkFocus(t, { linkBounds: bounds(72, 769) });
});

test("a desktop bar with display:none adds no clearance", (t) => {
  checkFocus(t, { actions: chrome(0, 0, { rendered: false }), linkBounds: bounds(762, 806) });
});

test("an invisible bar with a layout box adds no clearance", (t) => {
  checkFocus(t, {
    actions: chrome(777, 844, { visibility: "hidden" }),
    linkBounds: bounds(762, 806),
  });
});

test("a bar outside the viewport adds no clearance", (t) => {
  checkFocus(t, { actions: chrome(844, 911), linkBounds: bounds(762, 806) });
});

test("focus that moved before the animation frame does not scroll", (t) => {
  checkFocus(t, { active: false, linkBounds: bounds(762, 806) });
});

test("mouse focus does not scroll", (t) => {
  checkFocus(t, { keyboard: false, linkBounds: bounds(762, 806) });
});
