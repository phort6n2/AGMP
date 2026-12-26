import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import ts from "typescript";

// Run the component's effect and render its status with a synthetic clock and host.
const source = readFileSync(new URL("../src/components/MyWebAuditWidget.tsx", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.React },
});

function mount() {
  const host = { querySelector: () => null };
  const timers = new Map();
  let now = 0;
  let nextId = 0;
  let status;
  let effect;
  let message;
  const React = {
    useRef: () => ({ current: host }),
    useState: initial => [status ?? initial, value => { status = value; }],
    useEffect: callback => { effect = callback; },
    createElement: (_, props, ...children) => {
      if (props?.role === "status") message = children.join("");
    },
  };
  const exports = {};
  const imports = { react: React, "@/lib/site": { site: {} }, "./Icons": {}, "next/image": {} };
  const run = new Function("exports", "require", "React", "Date", "document", "setTimeout", "clearTimeout", outputText);
  run(exports, name => imports[name], React, { now: () => now }, { createElement: () => ({ dataset: {} }) },
    (callback, delay) => {
      const id = ++nextId;
      timers.set(id, { callback, time: now + delay });
      return id;
    },
    id => timers.delete(id));

  function render() {
    message = undefined;
    exports.MyWebAuditWidget({ compact: true, widgetKey: "9ac9e4" });
    return message;
  }
  render();
  const unmount = effect();
  return {
    render, unmount, timers,
    advanceTo(time) {
      for (const [id, timer] of timers) {
        if (timer.time > time) break;
        now = timer.time;
        timers.delete(id);
        timer.callback();
      }
      now = time;
    },
    attach() {
      const styles = [];
      const attributes = new Map();
      const input = {
        placeholder: "Shop name*",
        classList: { contains: name => name === "required" },
        hasAttribute: name => attributes.has(name),
        setAttribute: (name, value) => attributes.set(name, value),
      };
      host.shadowRoot = {
        querySelector: selector => selector === 'input[name="company_name"]' ? input : styles[0],
        querySelectorAll: () => [input],
        append: style => styles.push(style),
      };
      return { styles, attributes };
    },
  };
}

for (const arrival of [300, 9000, 34000]) {
  test(`form arriving at ${arrival}ms clears status and initializes once`, () => {
    const widget = mount();
    widget.advanceTo(arrival);
    assert.match(widget.render(), arrival < 8000 ? /Loading/ : /taking longer/);
    const { styles, attributes } = widget.attach();
    widget.advanceTo(arrival + 1000);
    assert.equal(widget.render(), undefined);
    assert.equal(widget.timers.size, 0);
    assert.equal(styles.length, 1);
    assert.equal(styles[0].dataset.agmpAi, "true");
    assert.match(styles[0].textContent, /#ff783b/);
    assert.equal(attributes.get("aria-label"), "Shop name");
    assert.equal(attributes.get("aria-required"), "true");
    widget.unmount();
  });
}

test("unmount cancels pending checks even after 32 seconds", () => {
  const widget = mount();
  widget.advanceTo(33000);
  assert.equal(widget.timers.size, 1);
  widget.unmount();
  assert.equal(widget.timers.size, 0);
});
