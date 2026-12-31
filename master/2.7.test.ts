import { test, expect } from "bun:test"
test("2.7 · Validate configuration once", async () => {
  const result = ["","0","4310","1e3","65536"].filter(s=>/^[0-9]+$/.test(s)&&+s>0&&+s<=65535)
  expect(result).toEqual(["4310"])
})
