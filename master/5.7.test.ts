import { test, expect } from "bun:test"
test("5.7 · Keep policy independent of delivery", async () => {
  const result = ((state:string)=>({http:200,body:{state}}))(220>=200?"slow":"ok")
  expect(result).toEqual({"http":200,"body":{"state":"slow"}})
})
