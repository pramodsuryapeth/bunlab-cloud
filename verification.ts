import { createHmac, randomBytes, randomInt, createHash } from "node:crypto"
import { MongoServerError, type Db } from "mongodb"
import { sendCode } from "./mail"

type Pending = {
  email:string, hash:string, challenge:string, proof:string,
  expires:Date, retry:Date, remaining:number
}
const key = (id:string) => createHash("sha256").update(id).digest("hex")
const proof = (id:string,code:string) => createHmac("sha256",id).update(code).digest("hex")
const fail = (status:number,message:string) => Response.json({message},{status,headers:{"Cache-Control":"no-store"}})

export async function verification(db:Db, deliver=sendCode) {
  const limits=db.collection<{_id:string,count:number,expires:Date}>("signupMailLimits")
  await limits.createIndex({expires:1},{expireAfterSeconds:0})
  async function reserve(bucket:string,max:number,now:number){
    const hour=Math.floor(now/3600000)
    const record=await limits.findOneAndUpdate({_id:hour+":"+bucket},
      {$inc:{count:1},$setOnInsert:{expires:new Date((hour+1)*3600000)}},
      {upsert:true,returnDocument:"after"})
    return !!record && record.count<=max
  }
  const pending = db.collection<Pending>("pendingSignups")
  await pending.createIndex({email:1},{unique:true})
  await pending.createIndex({expires:1},{expireAfterSeconds:0})
  const invalid = () => fail(400,"This code is incorrect or expired. Try again or request a new code.")
  async function start(email:string,hash:string,previous?:string) {
    const id = randomBytes(32).toString("hex")
    const code = randomInt(1000000).toString().padStart(6,"0")
    const now = Date.now()
    const record:Pending = {
      email,hash,challenge:key(id),proof:proof(id,code),remaining:5,
      expires:new Date(now+600000),retry:new Date(now+60000)
    }
    const wait = () => fail(429,"Wait a minute before requesting a new code.")
    try {
      // Unique email prevents two processes from sending during the same cooldown.
      const result = await pending.updateOne({
        email,retry:{$lte:new Date(now)},...(previous?{challenge:key(previous),expires:{$gt:new Date(now)}}:{})
      },{$set:record},{upsert:!previous})
      if (!result.matchedCount && !result.upsertedCount) return wait()
    } catch(e) {
      if (e instanceof MongoServerError && e.code===11000) return wait()
      throw e
    }
    // Count deliveries across all containers, including resends and Gmail aliases.
    const [local,domain]=email.split("@")
    const mailbox=domain==="gmail.com" || domain==="googlemail.com"
      ? local.split("+")[0].replaceAll(".","")+"@gmail.com" : email
    if (!await reserve(key(mailbox),6,now) || !await reserve("total",60,now)){
      await pending.deleteOne({email,challenge:record.challenge})
      return fail(429,"Email limit reached. Please try again in an hour.")
    }
    try { await deliver(email,code) } catch {
      await pending.deleteOne({email,challenge:record.challenge})
      return fail(503,"We couldn’t send your email. Please restart signup later or contact the platform owner.")
    }
    // Only the browser that requested the code receives this separate random secret.
    return Response.json({challenge:id},{status:202,headers:{"Cache-Control":"no-store"}})
  }
  async function finish(email:string,id:unknown,code:unknown,resend:boolean) {
    if (typeof id!=="string" || !/^[a-f0-9]{64}$/.test(id)) return invalid()
    const match = {email,challenge:key(id),expires:{$gt:new Date()}}
    if (resend) {
      const old=await pending.findOne(match)
      return old ? start(email,old.hash,id) : fail(400,"Start signup again to get a fresh code.")
    }
    if (typeof code!=="string" || !/^\d{6}$/.test(code)) return invalid()
    const filter={...match,remaining:{$gt:0}}
    const expected=proof(id,code)
    const row=await pending.findOneAndDelete({...filter,proof:expected})
    if (!row) {
      await pending.updateOne({...filter,proof:{$ne:expected}},{$inc:{remaining:-1}})
      return invalid()
    }
    return row.hash
  }
  return {start,finish}
}
