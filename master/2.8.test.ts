import { test, expect } from "bun:test"
test("2.8 · Distinguish build and runtime paths", async () => {
  const result = new URL("./defaults.json","file:///opt/tool/main.js").pathname
  expect(result).toEqual("/opt/tool/defaults.json")
})
