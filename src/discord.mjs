import { readFile } from "node:fs/promises";
import { join } from "node:path";

const ALLOWED_HOSTS = new Set(["discord.com", "discordapp.com"]);

function isValidWebhookUrl(rawUrl) {
  if (typeof rawUrl !== "string" || rawUrl.length === 0) return false;
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === "https:" &&
      ALLOWED_HOSTS.has(parsed.hostname) &&
      parsed.pathname.startsWith("/api/webhooks/")
    );
  } catch {
    return false;
  }
}

/** Posts to the Effectum Systems channel. The hook file is gitignored. */
export async function notifySystems(root, content) {
  if (typeof content !== "string" || content.trim().length === 0) {
    return { ok: false, skipped: true, reason: "empty_content" };
  }
  try {
    const raw = await readFile(join(root, "data", "discord-webhooks.json"), "utf8");
    const parsed = JSON.parse(raw);
    const url = parsed?.["effectum-systems"];
    if (!isValidWebhookUrl(url)) {
      return { ok: false, skipped: true, reason: "invalid_webhook_url" };
    }
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        content: content.slice(0, 1800),
        thread_name: "Claim Receipt",
      }),
      signal: AbortSignal.timeout(5000),
    });
    return { ok: res.ok, status: res.status };
  } catch (err) {
    return { ok: false, error: err?.name || "webhook_error" };
  }
}
