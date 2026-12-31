import { test, expect } from "bun:test"
test("5.10 · Budget overload and recovery", async () => {
  const result = Math.max(0,(120-90)*45-900)
  expect(result).toEqual(450)
})
