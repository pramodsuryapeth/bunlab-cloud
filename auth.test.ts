import { test, expect } from "bun:test"
import { MongoClient } from "mongodb"
import { protect } from "./auth"
test("MongoDB account lifecycle",async()=>{
  const client = new MongoClient(Bun.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27017",{serverSelectionTimeoutMS:3000})
  await client.connect()
  const db = client.db("pw_test_"+crypto.randomUUID())
  try {
    const handle = await protect(db,()=>[])
    const origin = "http://127.0.0.1:4310"
    const password = crypto.randomUUID()
    function call(path:string,cookie="",pass:string=password,source=origin){
      const write = path.startsWith("/sign")
      const headers = {host:"127.0.0.1:4310",origin:source,cookie,"Content-Type":"application/json"}
      const body = write?JSON.stringify({email:"User@example.com",password:pass}):undefined
      return handle(new Request(origin+path,{method:write?"POST":"GET",headers,body}))
    }
    expect((await call("/history")).status).toBe(401)
    expect((await call("/signup","","short")).status).toBe(400)
    expect((await call("/signup","",password,"https://example.org")).status).toBe(403)
    const signup = await call("/signup")
    expect(signup.status).toBe(200)
    expect(signup.headers.get("set-cookie")).toContain("HttpOnly")
    const user = await db.collection("users").findOne({email:"user@example.com"})
    expect(user?.hash).toStartWith("$argon2id$")
    expect((await call("/signup")).status).toBe(409)
    expect((await call("/signin","",crypto.randomUUID())).status).toBe(401)
    const cookie = signup.headers.get("set-cookie")!.split(";")[0]
    expect((await call("/history",cookie)).status).toBe(200)
    expect((await call("/signout",cookie)).status).toBe(200)
    expect((await call("/history",cookie)).status).toBe(401)
    const login = await call("/signin")
    expect(login.status).toBe(200)
    const fresh = login.headers.get("set-cookie")!.split(";")[0]
    expect(fresh).not.toBe(cookie)
    expect((await call("/session",fresh)).status).toBe(200)
    await db.collection("sessions").updateMany({},{$set:{expires:new Date(0)}})
    expect((await call("/history",fresh)).status).toBe(401)
  } finally {
    try { await db.dropDatabase() } finally { await client.close() }
  }
},15000)
