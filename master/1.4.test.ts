import { test, expect } from "bun:test"
test("1.4 · Control closure lifetime", async () => {
  const result = [1,2,3].map(n=>()=>n).map(read=>read())
  expect(result).toEqual([1,2,3])
})
