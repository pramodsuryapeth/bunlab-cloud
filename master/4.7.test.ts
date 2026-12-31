import { test, expect } from "bun:test"
test("4.7 · Measure decisions that matter", async () => {
  const result = [[true,true],[false,true],[true,false]].map(([session,owner])=>session&&owner)
  expect(result).toEqual([true,false,false])
})
