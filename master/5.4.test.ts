import { test, expect } from "bun:test"
test("5.4 · Estimate the critical path", async () => {
  const result = Math.max(80,120,200)+30
  expect(result).toEqual(230)
})
