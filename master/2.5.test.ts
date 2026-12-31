import { test, expect } from "bun:test"
test("2.5 · Understand module identity", async () => {
  const result = new URL("./lib/../config.ts","file:///app/main.ts").href
  expect(result).toEqual("file:///app/config.ts")
})
