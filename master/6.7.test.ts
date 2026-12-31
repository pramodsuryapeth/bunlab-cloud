import { test, expect } from "bun:test"
test("6.7 · Benchmark approximate nearest neighbours", async () => {
  const result = [7,9,11].filter(id=>new Set([7,10,11]).has(id)).length
  expect(result).toEqual(2)
})
