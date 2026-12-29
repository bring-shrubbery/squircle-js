import assert from "node:assert/strict";
import test from "node:test";
import {
  analyticsEnabled,
  analyticsMode,
} from "../apps/web/lib/analytics-policy.ts";

test("only US defaults on, and explicit refusal or GPC always wins", () => {
  for (const country of ["US", "LT", "GB", "CA", "BR", "", null, "XX", "us"]) {
    const mode = analyticsMode(country, false);
    assert.equal(analyticsEnabled(mode, null), country === "US");
    assert.equal(analyticsEnabled(mode, "decline"), false);
    assert.equal(analyticsEnabled(mode, "allow"), true);
    for (const choice of ["allow", "decline", null]) {
      assert.equal(
        analyticsEnabled(analyticsMode(country, true), choice),
        false
      );
    }
  }
});
