import { test, expect } from "bun:test"
test("2.3 · Detect drift in a release", async () => {
  const result = Bun.semver.satisfies("1.9.0","~1.4.2")
  expect(result).toEqual(false)
})
