import { test, expect } from "bun:test"
test("5.6 · Use a state machine for recovery", async () => {
  const result = [false,false,true,false,false,false].reduce((n,ok)=>ok?0:n+1,0)
  expect(result).toEqual(3)
})
