import { test, expect } from "bun:test"
test("1.3 · Stop on the first broken invariant", async () => {
  const result = [41,42,43,46,47].findIndex((v,i,a)=>i>0 && v!==a[i-1]!+1)
  expect(result).toEqual(3)
})
