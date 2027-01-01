import { verification } from "./verification"
import { strong } from "./password"
import { learning } from "./learning"
import { MongoServerError, type Db } from "mongodb"
import { createHash, randomBytes } from "node:crypto"
import { route } from "./api"
import type { Reading } from "./rules"
const digest = (key:string) => createHash("sha256").update(key).digest("hex")
const seconds = 8 * 3600
import { cloud, origin } from "./cloud"
function reply(status:number, message:string, cookie?:string) {
  const headers = new Headers({"Cache-Control":"no-store"})
  if (cookie) headers.set("Set-Cookie",cookie)
  return Response.json({message},{status,headers})
}
export async function protect(db:Db, recent:()=>Reading[] | Promise<Reading[]>, deliver?:(email:string,code:string)=>Promise<void>) {
  const verify = await verification(db,deliver)
  const users = db.collection<{email:string,hash:string,verifiedAt?:Date}>("users")
  const sessions = db.collection<{key:string,email:string,expires:Date}>("sessions")
  await users.createIndex({email:1},{unique:true})
  await sessions.createIndex({key:1},{unique:true})
  await sessions.createIndex({expires:1},{expireAfterSeconds:0})
  await db.collection("learning").createIndex({owner:1,key:1},{unique:true})
  await db.collection("curriculum").createIndex({edition:1},{unique:true})
  const dummy = await Bun.password.hash(crypto.randomUUID(),"argon2id")
  let reset = 0, attempts = 0
  return async function handle(req:Request) {
    const path = new URL(req.url).pathname
    if (!cloud && req.headers.get("host") !== "127.0.0.1:4310") return reply(403,"Use http://127.0.0.1:4310")
    if (cloud && Bun.env.BUNLAB_VERCEL!=="1" && path==="/") return Response.redirect(origin,302)
    if (req.method==="GET" && ["/book.svg","/inter.woff2","/mono.woff2"].includes(path)) return new Response(Bun.file("public"+path))
    if (["/","/ui.js","/health"].includes(path)) return route(req,recent)
    const token = new Bun.CookieMap(req.headers.get("cookie") ?? "").get("pw_session")
    const key = digest(token ?? "")
    const flags = (cloud ? "; Secure" : "") + "; Path=/; HttpOnly; SameSite=Strict; Max-Age="
    try {
      if (["/signup","/verify","/resend","/signin","/signout"].includes(path)) {
        if (req.method !== "POST") return reply(405,"POST required")
        if (req.headers.get("origin") !== origin || req.headers.get("content-type")?.split(";")[0] !== "application/json") return reply(403,"Invalid request")
        if (path === "/signout") {
          await sessions.deleteOne({key})
          return reply(200,"Signed out","pw_session="+flags+"0")
        }
        if (Date.now() >= reset) { reset = Date.now()+60000; attempts = 0 }
        if (++attempts > 15) return reply(429,"Please wait a minute and try again.")
        const body = await req.json().catch(()=>null)
        const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
        const password = body?.password
        if (email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return reply(400,"Use a valid email address.")
        if (path==="/signup" && !/^[a-z0-9._%+'-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(email)) return reply(400,"Use a valid email address.")
        if (path === "/verify" || path === "/resend") {
          const hash=await verify.finish(email,body.challenge,body.code,path==="/resend")
          if (hash instanceof Response) return hash
          await users.insertOne({email,hash,verifiedAt:new Date()})
        } else if (path === "/signup") {
          if (typeof password!=="string" || !strong(password)) return reply(400,"Use 8–128 characters with uppercase, lowercase, a number and a symbol.")
          if (await users.findOne({email})) return reply(409,"Account unavailable. Try signing in.")
          return await verify.start(email,await Bun.password.hash(password,"argon2id"))
        } else {
          if (typeof password!=="string" || !password || password.length>256) return reply(400,"Enter your password.")
          const user = await users.findOne({email})
          const valid = await Bun.password.verify(password,user?.hash ?? dummy)
          if (!valid || !user) return reply(401,"Incorrect email or password.")
        }
        const fresh = randomBytes(32).toString("hex")
        await sessions.insertOne({key:digest(fresh),email,expires:new Date(Date.now()+seconds*1000)})
        return reply(200,email,"pw_session="+fresh+flags+seconds)
      }
      const session = token && await sessions.findOne({key,expires:{$gt:new Date()}})
      if ((path === "/course/" || (!session && path === "/course")) && (req.method === "GET" || req.method === "HEAD")) {
        return new Response(null,{status:302,headers:{"Location":session ? "/course" : "/","Cache-Control":"no-store"}})
      }
      if (!session) return reply(401,"Please sign in.")
      if (path === "/session") return reply(200,session.email)
      if (path==="/state" || path==="/catalog") return await learning(db,session.email,req)
      if(req.method==="GET" && path==="/compiler.js"){
        const gzip=req.headers.get("accept-encoding")?.includes("gzip")
        const headers=new Headers({"Content-Type":"text/javascript; charset=utf-8","Cache-Control":"private, max-age=3600","Vary":"Accept-Encoding"})
        if(gzip) headers.set("Content-Encoding","gzip")
        return new Response(Bun.file(gzip?"public/compiler.js.gz":"public/compiler.js"),{headers})
      }
      const assets = ["course","course.js","style.css","tools.css","book.svg","inter.woff2","mono.woff2","BunLab-Phase5.zip","BunLab-Phase6.zip"]
      if(req.method==="GET" && assets.includes(path.slice(1))) return new Response(Bun.file("public/"+(path==="/course"?"index.html":path.slice(1))),{headers:{"Cache-Control":"no-store"}})
      return await route(req,recent)
    } catch (error) {
      if (error instanceof MongoServerError && error.code===11000) return reply(409,"Account unavailable. Try signing in.")
      return reply(503,"Account service unavailable. Check MongoDB.")
    }
  }
}
