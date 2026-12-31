import React, { useState, useEffect } from "react"
import { createRoot } from "react-dom/client"
import { Panel } from "./Panel"
import type { Reading } from "./rules"
async function historyRows(): Promise<Reading[]> {
  const res = await fetch("/history",{signal:AbortSignal.timeout(15000)})
  if (res.status===401) window.location.reload()
  if (!res.ok) throw Error("History unavailable")
  return await res.json()
}
function App(){
  const [account,set] = useState<string|null>(null)
  const [signup,change] = useState(false)
  const [busy,wait] = useState(false)
  const [error,warn] = useState("")
  async function send(path:string, data?:FormData){
    wait(true); warn("")
    try {
      const res = await fetch(path,data?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:data.get("email"),password:data.get("password"),invite:data.get("invite")})}:{})
      const {message} = await res.json()
      if (path==="/session" && res.status===401) return set("")
      if (!res.ok) throw Error(message)
      set(path==="/signout"?"":message)
      change(false)
    } catch(e) {
      set(old=>old??""); warn(e instanceof Error?e.message:"Try again.")
    } finally { wait(false) }
  }
  useEffect(()=>{ void send("/session") },[])
  if (account===null) return <p>Checking your session…</p>
  if (account) return <>
    <div className="bar"><strong>{account}</strong><button disabled={busy} onClick={()=>send("/signout",new FormData())}>Sign out</button></div>
    <p role="alert">{error}</p>
    <p><a href="/course">Open BunLab · 6 phases and 52 master labs →</a></p>
    <Panel load={historyRows}/>
    <p>Shared monitor · Green is OK, gold is slow and red means failed.</p>
  </>
  const title = signup?"Sign up":"Sign in"
  return <form key={title} onSubmit={e=>{
    e.preventDefault()
    const fields = new FormData(e.currentTarget)
    if (signup && fields.get("password")!==fields.get("confirm")) return warn("Passwords must match.")
    void send(signup?"/signup":"/signin",fields)
  }}>
    <small>BUNLAB · PULSEWATCH</small><h2>{title}</h2>
    <p>{signup?"Create an account for this shared monitor.":"Sign in to view service health and recent checks."}</p>
    <fieldset disabled={busy}>
      <label>Email<input name="email" type="email" autoComplete="username" maxLength={254} required/></label>
      <label>Password<input type="password" name="password" autoComplete={signup?"new-password":"current-password"} minLength={15} maxLength={128} required/></label>
      <small>Use 15–128 characters.</small>
      {signup&&<label>Confirm password<input type="password" name="confirm" autoComplete="new-password" required/></label>}
      {signup&&<label>Signup code<input type="password" name="invite" autoComplete="off" placeholder="Required on hosted sites"/></label>}
      <p role="alert">{error}</p>
      <button type="submit">{busy?"Please wait…":title}</button>
      <button className="switch" type="button" onClick={()=>{change(!signup);warn("")}}>{signup?"Already registered? Sign in":"New here? Sign up"}</button>
    </fieldset>
  </form>
}
createRoot(document.getElementById("root")!).render(<App/>)
