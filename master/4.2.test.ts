import { test, expect } from "bun:test"
test("4.2 · Isolate shared module state", async () => {
  const result = ((make:()=>()=>number)=>{const a=make(),b=make();return [a(),a(),b()]})(()=>{let n=0;return ()=>++n})
  expect(result).toEqual([1,2,1])
})
