import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Posts to the Effectum Systems channel. The hook file is gitignored. */
export async function notifySystems(root, content) {
  try {
    const raw = await readFile(join(root, "data", "discord-webhooks.json"), "utf8");
    const url = JSON.parse(raw)["effectum-systems"];
    if (typeof url !== "string" || url.length === 0) return;
    await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        content: content.slice(0, 1800),
        thread_name: "Claim Receipt",
      }),
    });
  } catch {
    // The desk receipt still returns if Discord is down.
  }
}
