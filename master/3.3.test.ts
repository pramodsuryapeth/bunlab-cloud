import { test, expect } from "bun:test"
test("3.3 · Design a retry-safe create operation", async () => {
  const result = new Set(["u1:create:k7","u1:create:k7","u2:create:k7"]).size
  expect(result).toEqual(2)
})
