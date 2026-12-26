import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadDesk, runReceipt } from "./src/receipt.mjs";
import { ensureOwner, login, readSession } from "./src/auth.mjs";
import { notifySystems } from "./src/discord.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));
const publicDir = join(root, "public");
const port = Number(process.env.PORT || 4317);

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".json": "application/json; charset=utf-8",
};

function send(res, status, body, type, extra = {}) {
  res.writeHead(status, { "content-type": type, ...extra });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 4000) {
        reject(Object.assign(new Error("body too large"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}"));
      } catch {
        reject(Object.assign(new Error("bad json"), { status: 400 }));
      }
    });
    req.on("error", reject);
  });
}

function publicPath(urlPath) {
  switch (urlPath.split("?")[0]) {
    case "/":
    case "/index.html":
      return join(publicDir, "index.html");
    case "/claim":
    case "/claim.html":
      return join(publicDir, "claim.html");
    case "/styles.css":
      return join(publicDir, "styles.css");
    case "/app.js":
      return join(publicDir, "app.js");
    case "/brand/effectum.png":
      return join(publicDir, "brand", "effectum.png");
    case "/brand/effectum-systems.png":
      return join(publicDir, "brand", "effectum-systems.png");
    case "/brand/effectum-pro.png":
      return join(publicDir, "brand", "effectum-pro.png");
    case "/brand/ttm.png":
      return join(publicDir, "brand", "ttm.png");
    case "/brand/systems-map.png":
      return join(publicDir, "brand", "systems-map.png");
    default:
      return null;
  }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://127.0.0.1");
    if (req.method === "GET" && url.pathname === "/api/desk") {
      send(res, 200, JSON.stringify(await loadDesk()), types[".json"]);
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/session") {
      const session = await readSession(req.headers.cookie);
      send(res, 200, JSON.stringify({ session }), types[".json"]);
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/login") {
      const body = await readBody(req);
      const token = await login(String(body.handle || ""), String(body.password || ""));
      if (!token) {
        send(res, 401, JSON.stringify({ error: "login failed" }), types[".json"]);
        return;
      }
      send(res, 200, JSON.stringify({ ok: true }), types[".json"], {
        "set-cookie": `desk=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200`,
      });
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/logout") {
      send(res, 200, JSON.stringify({ ok: true }), types[".json"], {
        "set-cookie": "desk=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0",
      });
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/bench") {
      const session = await readSession(req.headers.cookie);
      if (!session) {
        send(res, 401, JSON.stringify({ error: "login required" }), types[".json"]);
        return;
      }
      const body = await readBody(req);
      const receipt = await runReceipt(body.message, body.model || "mock");
      send(res, 200, JSON.stringify({ session, receipt }), types[".json"]);
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/receipt") {
      const receipt = await runReceipt();
      send(res, 200, JSON.stringify(receipt), types[".json"]);
      await notifySystems(root, "Effectum Systems Claim Receipt ran on the public MIT harness.");
      return;
    }
    if (req.method !== "GET") {
      send(res, 405, "method not allowed", "text/plain; charset=utf-8");
      return;
    }
    const file = publicPath(url.pathname);
    if (!file) {
      send(res, 403, "forbidden", "text/plain; charset=utf-8");
      return;
    }
    const body = await readFile(file);
    send(res, 200, body, types[extname(file)] || "application/octet-stream");
  } catch (error) {
    const status = error && error.status ? error.status : error && error.code === "ENOENT" ? 404 : 500;
    send(res, status, status === 404 ? "not found" : "desk error", "text/plain; charset=utf-8");
  }
});

await ensureOwner();
server.listen(port, "127.0.0.1", () => {
  console.log(`effectum-systems desk http://127.0.0.1:${port}`);
});
