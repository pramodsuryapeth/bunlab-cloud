import { test, expect } from "bun:test"
test("2.4 · Make impossible states harder to express", async () => {
  const result = ((r:{ok:true,value:number}|{ok:false,reason:string})=>r.ok?r.value:r.reason)({ok:false,reason:"stale"})
  expect(result).toEqual("stale")
})
