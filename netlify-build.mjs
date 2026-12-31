import {cpSync,copyFileSync,writeFileSync,mkdirSync} from "node:fs"
const api=(process.env.API_ORIGIN||process.argv[2]||"").trim().replace(/\/$/,"")
mkdirSync("netlify-dist",{recursive:true})
if (!api) {
 writeFileSync("netlify-dist/index.html","<!doctype html><title>BunLab</title><h1>BunLab setup in progress</h1><p>The site owner is connecting the service.</p>")
 process.exit(0)
}
if (!/^https:\/\/[a-zA-Z0-9-]+\.onrender\.com$/.test(api)) throw Error("API_ORIGIN must be your HTTPS Render service URL")
cpSync("public","netlify-dist",{recursive:true})
copyFileSync("public/index.html","netlify-dist/classroom.html")
for(const file of ["index.html","ui.js"])copyFileSync(file,"netlify-dist/"+file)
const endpoints=['signup','verify','resend','signin','signout','session','history','health','catalog','state']
const rules=endpoints.map(p=>'/'+p+'  '+api+'/'+p+'  200!')
writeFileSync("netlify-dist/_redirects",[...rules,"/course  /classroom.html  200!",""].join("\n"))
writeFileSync("netlify-dist/_headers","/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: same-origin\n  X-Frame-Options: DENY\n  Cache-Control: no-store\n")
