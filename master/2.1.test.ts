import { test, expect } from "bun:test"
test("2.1 · Separate execution from type checking", async () => {
  const result: unknown = (JSON.parse('"20"') as number)+5
  expect(result).toEqual("205")
})
