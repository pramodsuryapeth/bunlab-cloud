import { test, expect } from "bun:test"
test("3.5 · Trace middleware unwinding", async () => {
  const result = await (async()=>{const log=["start"];try{await Promise.resolve();log.push("handler")}finally{log.push("end")}return log})()
  expect(result).toEqual(["start","handler","end"])
})
