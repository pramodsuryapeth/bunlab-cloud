import type { Reading } from "./rules"
export async function route(req: Request, recent: () => Reading[] | Promise<Reading[]>) {
  const path = new URL(req.url).pathname
  if (req.method !== "GET") return new Response("GET only", {status:405, headers:{Allow:"GET"}})
  if (path === "/health") return new Response("ready")
  if (path === "/history") return Response.json(await recent(), {headers:{"Cache-Control":"no-store"}})
  if (path === "/") return new Response(Bun.file("index.html"))
  if (path === "/ui.js") return new Response(Bun.file("ui.js"))
  return new Response("Not found", {status:404})
}
