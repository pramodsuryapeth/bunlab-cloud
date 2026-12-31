import { test, expect } from "bun:test"
import { classify, summarize } from "./rules"
import { route } from "./api"
import { probe } from "./probe"
const row = (ms: number, status = 200) => ({at:1, ms, status})
test("threshold and failure precedence", () => {
  expect(classify(row(199))).toBe("ok")
  expect(classify(row(200))).toBe("slow")
  expect(classify(row(350,503))).toBe("down")
  expect(classify(row(0,0))).toBe("down")
  expect(() => classify(row(-1))).toThrow()
})
test("successful p95 and empty windows", () => {
  expect(summarize([]).p95).toBeNull()
  expect(summarize([row(20),row(100),row(800,500)])).toEqual({total:3,failed:1,p95:100})
})
test("HTTP contract", async () => {
  const send = (path:string, method="GET") => route(new Request("http://localhost"+path,{method}),()=>[row(42)])
  expect(await (await send("/history")).json()).toEqual([row(42)])
  expect((await send("/missing")).status).toBe(404)
  expect((await send("/history","POST")).status).toBe(405)
})
test("real loopback request", async () => {
  const server = Bun.serve({hostname:"127.0.0.1",port:0,fetch:()=>new Response("busy",{status:503})})
  try {
    expect((await probe(server.url.href)).status).toBe(503)
  } finally {
    server.stop(true)
  }
})
