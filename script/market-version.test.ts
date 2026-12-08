import assert from "node:assert/strict";
import test from "node:test";

import { isMarketVersionNewer } from "../src/lib/marketVersion.ts";

test("orders -stable.N maintenance revisions for themes and plugins", () => {
  assert.equal(isMarketVersionNewer("1.4.19-stable.8", "1.4.19-stable.5"), true);
  assert.equal(isMarketVersionNewer("1.4.19-stable.10", "1.4.19-stable.8"), true);
  assert.equal(isMarketVersionNewer("0.1.17-stable.2", "0.1.17-stable.1"), true);
  assert.equal(isMarketVersionNewer("1.4.19-stable.8", "1.4.19-stable.8"), false);
  assert.equal(isMarketVersionNewer("1.4.19-stable.5", "1.4.19-stable.8"), false);
});

test("treats -stable.N as newer than the matching plain upstream version", () => {
  assert.equal(isMarketVersionNewer("1.4.19-stable.1", "1.4.19"), true);
  assert.equal(isMarketVersionNewer("1.4.19", "1.4.19-stable.1"), false);
});

test("orders base versions above -stable.N suffixes", () => {
  assert.equal(isMarketVersionNewer("1.4.20", "1.4.19-stable.8"), true);
  assert.equal(isMarketVersionNewer("1.4.19-stable.8", "1.4.20"), false);
});

test("orders SemVer prereleases, two-part versions, and v prefixes", () => {
  assert.equal(isMarketVersionNewer("1.5.0", "1.5.0-beta.1"), true);
  assert.equal(isMarketVersionNewer("1.5.0-beta.1", "1.5.0"), false);
  assert.equal(isMarketVersionNewer("1.5.0-beta.2", "1.5.0-beta.1"), true);
  assert.equal(isMarketVersionNewer("1.5.0-beta.10", "1.5.0-beta.2"), true);
  assert.equal(isMarketVersionNewer("1.0", "1.0.0"), false);
  assert.equal(isMarketVersionNewer("v1.0.1", "1.0.0"), true);
  assert.equal(isMarketVersionNewer("V1.4.19-STABLE.8", "1.4.19-stable.5"), true);
});

test("falls back safely on non-semver strings", () => {
  assert.equal(isMarketVersionNewer("custom-2", "custom-1"), true);
  assert.equal(isMarketVersionNewer("custom-1", "custom-1"), false);
  assert.equal(isMarketVersionNewer("1.0a", "1.0b"), true);
  assert.equal(isMarketVersionNewer("1.0a", "1.0a"), false);
});
