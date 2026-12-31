import { test, expect } from "bun:test"
test("4.5 · Use a deliberate mutation", async () => {
  const result = [0,199,200,201,500].filter(x=>(x>=200)!==(x>200))
  expect(result).toEqual([200])
})
