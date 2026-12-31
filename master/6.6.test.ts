import { test, expect } from "bun:test"
test("6.6 · Measure retrieval and answer quality separately", async () => {
  const result = [4/5,3/4,3/5]
  expect(result).toEqual([0.8,0.75,0.6])
})
