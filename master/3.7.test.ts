import { test, expect } from "bun:test"
test("3.7 · Choose an index from the query", async () => {
  const result = new Set([["a","note"],["b","note"],["a","note"]].map(pair=>JSON.stringify(pair))).size
  expect(result).toEqual(2)
})
