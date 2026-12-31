import { test, expect } from "bun:test"
test("5.5 · Inject time as a dependency", async () => {
  const result = ((now:()=>number)=>[70,71,101].map(at=>{const age=now()-at;return age>=0&&age<30}))(()=>100)
  expect(result).toEqual([false,true,false])
})
