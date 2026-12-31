import { test, expect } from "bun:test"
test("2.6 · Read characters across chunk boundaries", async () => {
  const result = ((d:TextDecoder)=>d.decode(Uint8Array.of(226),{stream:true})+d.decode(Uint8Array.of(130,172)))(new TextDecoder())
  expect(result).toEqual("€")
})
