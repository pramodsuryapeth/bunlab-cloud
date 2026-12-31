import { test, expect } from "bun:test"
test("3.8 · Estimate pool pressure", async () => {
  const result = 120*75/1000
  expect(result).toEqual(9)
})
