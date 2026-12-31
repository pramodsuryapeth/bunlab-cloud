// Keep the HTTP service reachable during setup. Never accept account data without storage.
const required = [
  !Bun.env.MONGODB_URI && "MONGODB_URI",
  (Bun.env.SIGNUP_CODE?.length ?? 0) < 20 && "SIGNUP_CODE",
  !(Bun.env.APP_ORIGIN || Bun.env.VERCEL_PROJECT_PRODUCTION_URL) && "APP_ORIGIN"
].filter(Boolean)
if (required.length && Bun.env.BUNLAB_CLOUD==="1") {
  console.warn("Production configuration incomplete:",required.join(", "))
  Bun.serve({hostname:"0.0.0.0",port:Number(Bun.env.PORT??10000),fetch(req){
    const headers={"Cache-Control":"no-store"}
    if(req.method!=="GET" || new URL(req.url).pathname!=="/")return Response.json({message:"Configuration pending"},{status:503,headers})
    return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>BunLab · Setup</title><body style="background:#eef6f2;font:17px/1.6 system-ui;color:#123a31;margin:12vh auto;padding:24px;max-width:580px"><strong style="color:#08795e">BunLab / PulseWatch</strong><h1>Setup in progress</h1><p>Sign-in and course access are paused until the owner finishes configuring the service.</p><p>Once setup is complete, refresh this page.</p></body></html>`,{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}})
  }})
} else {
  await import("./server")
}
export {}
