import { test, expect } from "bun:test"
test("3.6 · Bound a live stream", async () => {
  const result = new Map([["api",210],["db",40],["api",90]]).get("api")
  expect(result).toEqual(90)
})
