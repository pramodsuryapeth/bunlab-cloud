import { expect, test } from "bun:test"
import { MongoClient } from "mongodb"
import { protect } from "./auth"
test("learning state is private and survives recreating the handler",async()=>{
 const client=await new MongoClient(Bun.env.TEST_MONGODB_URI??"mongodb://127.0.0.1:27017",{serverSelectionTimeoutMS:3000}).connect()
 const db=client.db("learn_test_"+crypto.randomUUID())
 try{
  let code=""
  let handle=await protect(db,()=>[],async(_,value)=>{code=value})
  const origin="http://127.0.0.1:4310"
  function send(path:string,cookie="",body?:unknown){
   return handle(new Request(origin+path,{headers:{host:"127.0.0.1:4310",cookie,origin,"content-type":"application/json"},method:!body?"GET":(path==="/signup"||path==="/verify")?"POST":"PUT",body:JSON.stringify(body)}))
  }
  async function register(email:string){
   const pending=await send("/signup","",{email,password:"Aa1!"+crypto.randomUUID()})
   const res=await send("/verify","",{email,code,challenge:(await pending.json()).challenge})
   expect(res.status).toBe(200)
   return res.headers.get("set-cookie")!.split(";")[0]
  }
  const a=await register("a@example.org"),b=await register("b@example.org")
  const first={key:"masterNotes6.2",owner:"a@example.org",value:JSON.stringify("private")}
  expect((await send("/state")).status).toBe(401)
  expect((await send("/state",a,first)).status).toBe(204)
  expect((await send("/state",b,first)).status).toBe(409)
  expect((await send("/state",a,{...first,key:"$set"})).status).toBe(400)
  expect((await (await send("/state",b)).json()).values).toEqual({})
  handle=await protect(db,()=>[])
  expect((await (await send("/state",a)).json()).values[first.key]).toBe(first.value)
  expect((await send("/state",a,{...first,value:"false"})).status).toBe(204)
  expect(await db.collection("learning").countDocuments()).toBe(1)
 }finally{try{await db.dropDatabase()}finally{await client.close()}}
},15000)
