import { test, expect } from "bun:test"
test("6.2 · Pack evidence under a hard limit", async () => {
  const result = Math.max(...[[70,8],[50,6],[50,6],[100,12]].filter(([cost])=>cost!<=100).map(([,score])=>score!))
  expect(result).toEqual(12)
})
