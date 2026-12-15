import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadDesk, runReceipt } from "./src/receipt.mjs";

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

function send(res, status, body, type) {
  res.writeHead(status, { "content-type": type });
  res.end(body);
}

function publicPath(urlPath) {
  switch (urlPath.split("?")[0]) {
    case "/":
    case "/index.html":
      return join(publicDir, "index.html");
    case "/styles.css":
      return join(publicDir, "styles.css");
    case "/app.js":
      return join(publicDir, "app.js");
    case "/brand/effectum.png":
      return join(publicDir, "brand", "effectum.png");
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
    if (req.method === "POST" && url.pathname === "/api/receipt") {
      send(res, 200, JSON.stringify(await runReceipt()), types[".json"]);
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
    const missing = error && error.code === "ENOENT";
    send(
      res,
      missing ? 404 : 500,
      missing ? "not found" : "desk error",
      "text/plain; charset=utf-8"
    );
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`effectum-systems desk http://127.0.0.1:${port}`);
});
