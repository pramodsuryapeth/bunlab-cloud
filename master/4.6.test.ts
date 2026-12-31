import { test, expect } from "bun:test"
test("4.6 · Keep a fake faithful", async () => {
  const result = new Set([" Sam@example.org ","sam@example.org"].map(x=>x.trim().toLowerCase())).size
  expect(result).toEqual(1)
})
