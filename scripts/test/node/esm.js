import assert from "node:assert/strict";

const NativeDate = globalThis.Date;
const instant = NativeDate.UTC(2024, 5, 1);
const date = new NativeDate(instant);

// Install before importing so both classes capture the guarded constructor.
globalThis.Date = new Proxy(NativeDate, {
  construct(target, args, newTarget) {
    assert.notEqual(args.length, 0, "unexpected wall-clock read");
    return Reflect.construct(target, args, newTarget);
  },
});

try {
  const { UTCDate, UTCDateMini } = await import("../../../lib/index.js");

  for (const DateClass of [UTCDate, UTCDateMini]) {
    assert.equal(+new DateClass(instant), instant);
    assert.equal(+new DateClass(date.toISOString()), instant);
    assert.equal(+new DateClass(date), instant);
    assert.equal(+new DateClass(2024, 5, 1), instant);
  }
} finally {
  globalThis.Date = NativeDate;
}
