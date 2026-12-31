import { test, expect } from "bun:test"
test("4.1 · Test properties beyond examples", async () => {
  const result = ((p:(a:number[])=>number)=>p([3,100,7])===p([7,100,3]))(a=>[...a].sort((x,y)=>x-y)[Math.ceil(.95*a.length)-1]!)
  expect(result).toEqual(true)
})
