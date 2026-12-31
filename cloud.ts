// Server-only configuration. Never import this file in a browser entry point.
export const cloud = Bun.env.RENDER === "true" || Bun.env.BUNLAB_CLOUD === "1"
export const port = cloud ? Number(Bun.env.PORT ?? 10000) : 4310
export const origin = cloud ? (Bun.env.APP_ORIGIN ?? (Bun.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://"+Bun.env.VERCEL_PROJECT_PRODUCTION_URL : "")).trim().replace(/\/$/,"") : "http://127.0.0.1:4310"
export const invite = Bun.env.SIGNUP_CODE ?? ""
if (cloud) {
  if (!origin.startsWith("https://") || new URL(origin).origin !== origin) throw Error("Set APP_ORIGIN to the exact public HTTPS origin")
  if (!Bun.env.MONGODB_URI) throw Error("Set MONGODB_URI with a database name")
  if (invite.length < 20) throw Error("Set a private SIGNUP_CODE of at least 20 characters")
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error("Invalid PORT")
}
