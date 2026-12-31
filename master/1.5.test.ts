import { test, expect } from "bun:test"
test("1.5 · Copy the path you change", async () => {
  const result = [{ms:90},{ms:220}].map(r=>r.ms>=200?{...r,flag:true}:r)
  expect(result).toEqual([{"ms":90},{"ms":220,"flag":true}])
})
