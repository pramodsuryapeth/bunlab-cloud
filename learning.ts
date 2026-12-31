import { origin } from "./cloud"
import type { Db } from "mongodb"
export async function seed(db:Db){
  const json = await Bun.file("catalog.json").text()
  await db.collection("curriculum").updateOne({edition:"master-1"},{$set:{json}},{upsert:true})
}
export async function learning(db:Db,email:string,req:Request){
  const path = new URL(req.url).pathname
  const headers = {"Cache-Control":"no-store"}
  const records = db.collection<{owner:string,key:string,value:string,updated:Date}>("learning")
  if (req.method==="GET" && path==="/catalog"){
    const pack = await db.collection("curriculum").findOne({edition:"master-1"})
    if(!pack) return new Response(null,{status:503})
    return new Response(pack.json,{headers:{...headers,"Content-Type":"application/json"}})
  }
  if (req.method==="GET"){
    const rows = await records.find({owner:email},{projection:{key:1,value:1}}).toArray()
    return Response.json({email,values:Object.fromEntries(rows.map(r=>[r.key,r.value]))},{headers})
  }
  if (req.method!=="PUT" || path!=="/state") return new Response(null,{status:405})
  if(req.headers.get("origin")!==origin || req.headers.get("content-type")!=="application/json") return new Response(null,{status:403})
  const body = await req.json().catch(()=>null)
  if(body?.owner!==email) return new Response(null,{status:409})
  if(typeof body.key!=="string" || !/^[a-zA-Z0-9.:-]{1,100}$/.test(body.key) || typeof body.value!=="string") return new Response(null,{status:400})
  try{ JSON.parse(body.value) }catch{ return new Response(null,{status:400}) }
  const key = body.key
  await records.updateOne({owner:email,key},{$set:{value:body.value,updated:new Date()}},{upsert:true})
  return new Response(null,{status:204,headers})
}
