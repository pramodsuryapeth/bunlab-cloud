import { test, expect } from "bun:test"
test("5.3 · Transfer work without copying", async () => {
  const result = (()=>{const b=new ArrayBuffer(64);const c=structuredClone(b,{transfer:[b]});return [b.byteLength,c.byteLength]})()
  expect(result).toEqual([0,64])
})
