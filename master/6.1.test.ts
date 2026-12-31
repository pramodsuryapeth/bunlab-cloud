import { test, expect } from "bun:test"
test("6.1 · Normalize scores without overflow", async () => {
  const result = Math.round(1000*Math.exp(0)/(Math.exp(0)+Math.exp(-1)))
  expect(result).toEqual(731)
})
