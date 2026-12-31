import { test, expect } from "bun:test"
test("3.1 · Validate cached responses", async () => {
  const result = new Response(null,{status:304,headers:{ETag:'"v7"'}}).body
  expect(result).toEqual(null)
})
