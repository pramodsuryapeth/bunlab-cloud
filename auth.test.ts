import { test, expect } from "bun:test"
import { MongoClient } from "mongodb"
import { protect } from "./auth"
test("MongoDB account lifecycle",async()=>{
  const client = new MongoClient(Bun.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27017",{serverSelectionTimeoutMS:3000})
  await client.connect()
  const db = client.db("pw_test_"+crypto.randomUUID())
  try {
    let code="",challenge=""
    const handle = await protect(db,()=>[],async(_,value)=>{code=value})
    const origin = "http://127.0.0.1:4310"
    const password = "BunLab1!"
    function call(path:string,cookie="",pass:string=password,source=origin){
      const write = path.startsWith("/sign") || path==="/verify" || path==="/resend"
      const headers = {host:"127.0.0.1:4310",origin:source,cookie,"Content-Type":"application/json"}
      const body = write?JSON.stringify({email:"User@example.com",password:pass,code,challenge}):undefined
      return handle(new Request(origin+path,{method:write?"POST":"GET",headers,body}))
    }
    for (const url of ["/course","/course/","/course?next=https://example.org"]) {
      const guest = await call(url)
      expect(guest.status).toBe(302)
      expect(guest.headers.get("location")).toBe("/")
      expect(guest.headers.get("cache-control")).toBe("no-store")
    }
    expect((await call("/session")).status).toBe(401)
    expect((await call("/history")).status).toBe(401)
    expect((await call("/signup","","short")).status).toBe(400)
    expect((await call("/signup","",password,"https://example.org")).status).toBe(403)
    const request = await call("/signup")
    expect(request.status).toBe(202)
    challenge=(await request.json()).challenge
    expect(code).toMatch(/^\d{6}$/)
    expect(request.headers.has("set-cookie")).toBe(false)
    expect(await db.collection("users").countDocuments()).toBe(0)
    expect((await call("/resend")).status).toBe(429)
    const correct=code
    code=code==="123456"?"999999":"123456"
    expect((await call("/verify")).status).toBe(400)
    code=correct
    const signup=await call("/verify")
    expect((await call("/verify")).status).toBe(400)
    expect(signup.status).toBe(200)
    expect(signup.headers.get("set-cookie")).toContain("HttpOnly")
    const user = await db.collection("users").findOne({email:"user@example.com"})
    expect(user?.hash).toStartWith("$argon2id$")
    expect((await call("/signup")).status).toBe(409)
    expect((await call("/signin","",crypto.randomUUID())).status).toBe(401)
    const cookie = signup.headers.get("set-cookie")!.split(";")[0]
    expect((await call("/history",cookie)).status).toBe(200)
    expect((await call("/course",cookie)).status).toBe(200)
    expect((await call("/signout",cookie)).status).toBe(200)
    expect((await call("/history",cookie)).status).toBe(401)
    expect((await call("/course",cookie)).headers.get("location")).toBe("/")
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

import { strong } from "./password"
import { verificationMessage } from "./mail"
import { verification } from "./verification"

test("password boundaries and branded email",()=>{
  expect(strong("Abcdef1!")).toBe(true)
  for (const bad of ["Abcde1!","abcdef1!","ABCDEF1!","Abcdefg!","Abcdef12","Abcdef1 ","Ab1!"+"x".repeat(125)]) expect(strong(bad)).toBe(false)
  const mail=verificationMessage("012345")
  for (const body of [mail.text,mail.html]) {
    for (const word of ["BunLab","Pramod Suryapeth","012345","10 minutes","All rights reserved"]) expect(body).toContain(word)
  }
  expect(mail.html).toContain("cid:bunlab-mark")
})

test("attempt limit, resend rotation, expiration, concurrency and mail failure",async()=>{
  const client=await new MongoClient(Bun.env.TEST_MONGODB_URI??"mongodb://127.0.0.1:27017").connect()
  const db=client.db("otp_test_"+crypto.randomUUID())
  try {
    const email="student@example.org"
    const requests=db.collection("pendingSignups")
    let code=""
    const v=await verification(db,async(_,value)=>{code=value})
    const first=(await (await v.start(email,"hash")).json()).challenge
    for(let i=0;i<5;i++) await v.finish(email,first,code==="000000"?"111111":"000000",false)
    expect(await v.finish(email,first,code,false)).toBeInstanceOf(Response)
    await requests.updateOne({email},{$set:{retry:new Date(0)}})
    const resend=await v.finish(email,first,null,true) as Response
    const next=(await resend.json()).challenge
    expect(next).not.toBe(first)
    expect(await v.finish(email,first,code,false)).toBeInstanceOf(Response)
    const results=await Promise.all([1,2].map(()=>v.finish(email,next,code,false)))
    expect(results.filter(x=>x==="hash")).toHaveLength(1)
    const last=(await (await v.start(email,"hash")).json()).challenge
    await requests.updateOne({email},{$set:{expires:new Date(0)}})
    expect(await v.finish(email,last,code,false)).toBeInstanceOf(Response)
    for(let i=0;i<7;i++){
      const send=await v.start("student+"+i+"@gmail.com","hash")
      expect(send.status).toBe(i<6?202:429)
    }
    const down=await verification(db,async()=>{throw Error("SMTP failure")})
    expect((await down.start("other@example.org","hash")).status).toBe(503)
    expect(await requests.countDocuments({email:"other@example.org"})).toBe(0)
  } finally { await db.dropDatabase();await client.close() }
})
