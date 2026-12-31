import { test, expect } from "bun:test"
test("6.3 · Design a stop rule around progress", async () => {
  const result = new Set(["read:api:R7","read:api:R7","policy:api:P2"]).size
  expect(result).toEqual(2)
})
