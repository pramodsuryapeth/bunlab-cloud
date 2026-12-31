import { test, expect } from "bun:test"
test("1.2 · Keep zero as a valid setting", async () => {
  const result = [0,null,undefined,2].map(n=>n??3)
  expect(result).toEqual([0,3,3,2])
})
