import { test, expect } from "bun:test"
import { openStore } from "./store"
import { guide } from "./guide"
import { MongoClient } from "mongodb"
test("retention and display order", async () => {
  const client = await new MongoClient(Bun.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27017",{serverSelectionTimeoutMS:3000}).connect()
  const temp = client.db("pw_test_"+crypto.randomUUID())
  const db = openStore(temp,"service-a")
  try {
    for (let n=1;n<=125;n++) await db.save({at:n,ms:n,status:200})
    expect(await db.count()).toBe(120)
    const rows = await db.recent()
    expect(rows).toHaveLength(30)
    expect(rows[0]?.at).toBe(96)
    expect(rows.at(-1)?.at).toBe(125)
    expect(await openStore(temp,"service-b").recent()).toEqual([])
  } finally { try{ await temp.dropDatabase() }finally{ await client.close() } }
},15000)
test("advice follows evidence", () => {
  const ask = (ms:number,status=200) => guide({at:1,ms,status})
  expect(ask(199)).toContain("Within limit")
  expect(ask(260)).toContain("[L1]")
  expect(ask(850)).toContain("[L2]")
  expect(ask(10,503)).toContain("[E1]")
  expect(ask(500,418)).toContain("No matching")
})
