import { test, expect } from "bun:test"
test("1.7 · Preserve a failure chain", async () => {
  const result = (new Error("save",{cause:new Error("offline")}).cause as Error).message
  expect(result).toEqual("offline")
})
