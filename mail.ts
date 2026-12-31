import { createTransport } from "nodemailer"

export function verificationMessage(code:string) {
  if (!/^\d{6}$/.test(code)) throw new Error("Invalid verification code")
  const footer = "© "+new Date().getFullYear()+" BunLab · Owned by Pramod Suryapeth. All rights reserved."
  return {
    subject: "Verify your email for BunLab",
    text: "Your BunLab verification code is "+code+". Enter it on the signup page within 10 minutes. Never share it. If you didn’t sign up, ignore this email.\n\n"+footer,
    html: `<!doctype html><html lang="en"><body style="margin:0;background:#eef4ef;font-family:Arial,sans-serif;color:#103c35">
<div style="display:none;max-height:0;overflow:hidden">Finish setting up your BunLab account. Your code expires in 10 minutes.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:36px 12px">
<table role="presentation" width="100%" style="max-width:520px;border:1px solid #dae5df;border-radius:22px;background:white;overflow:hidden" cellpadding="0" cellspacing="0">
<tr><td style="background:#103c35;padding:25px 30px;color:white;font-size:25px;font-weight:700;border-radius:21px 21px 0 0"><img src="cid:bunlab-mark" width="38" height="38" alt="" style="vertical-align:middle"> &nbsp;BunLab</td></tr>
<tr><td style="padding:32px 28px"><b style="color:#08765c;font-size:12px;letter-spacing:2px">ACCOUNT VERIFICATION</b>
<h1 style="font-size:27px;margin:15px 0">Welcome to BunLab!</h1>
<p style="font-size:16px;line-height:1.6">Enter this code on the signup page to verify your email and start your first Bun and TypeScript lesson.</p>
<div style="border-radius:14px;background:#e1f7e9;text-align:center;padding:23px 0;font:bold 32px monospace;letter-spacing:6px;color:#075742">${code}</div>
<p style="font-size:14px;text-align:center">Valid for <strong>10 minutes</strong> · Single use</p>
<p style="color:#506861;line-height:1.6;font-size:14px;margin-top:26px">Never share this code. If you didn’t request it, you can ignore this email. No account has been created.</p>
<hr style="border:0;border-top:1px solid #e0e9e3;margin:24px 0">
<b>Pramod Suryapeth</b><br><span style="font-size:13px;color:#506861">Founder &amp; platform owner, BunLab</span></td></tr></table>
<p style="font-size:12px;color:#526b64">${footer}</p></td></tr></table></body></html>`
  }
}

export async function sendCode(email:string, code:string) {
  const {SMTP_HOST:host,SMTP_USER:user,SMTP_FROM:from} = Bun.env
  const pass = Bun.env.SMTP_PASS || Bun.env.MTP_PASS
  const port = Number(Bun.env.SMTP_PORT ?? 587)
  if (!host || !user || !pass || !from || ![465,587].includes(port)) throw Error("SMTP configuration missing")
  const transport = createTransport({
    host, port, secure:port===465, requireTLS:true, auth:{user,pass},
    connectionTimeout:10000, greetingTimeout:10000, socketTimeout:15000,
    disableFileAccess:true, disableUrlAccess:true
  })
  await transport.sendMail({
    from:{name:"BunLab",address:from},to:{name:"",address:email},
    ...verificationMessage(code),
    attachments:[{filename:"bunlab.png",content:Buffer.from(await Bun.file("bunlab.png").arrayBuffer()),cid:"bunlab-mark",contentType:"image/png"}]
  })
}
