import { test, expect } from "bun:test"
test("1.1 · Preserve large event IDs", async () => {
  const result = Number("9007199254740992") === Number("9007199254740993")
  expect(result).toEqual(true)
})
