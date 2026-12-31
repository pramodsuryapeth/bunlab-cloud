import { test, expect } from "bun:test"
test("4.8 · Separate queue time from work time", async () => {
  const result = 950-40-110
  expect(result).toEqual(800)
})
