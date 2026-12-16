const cloudflareModels = new Set([
  "@cf/deepseek-ai/deepseek-v4.1-flash-1214",
  "@cf/cloudflare/clef-2",
]);

export function knownModel(model) {
  return model === "mock" || cloudflareModels.has(model);
}

export async function cloudflareComplete(model, message) {
  if (!cloudflareModels.has(model)) {
    throw new Error("unknown model");
  }
  const token = process.env.CLOUDFLARE_API_TOKEN;
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  if (!token || !account) {
    return {
      mode: "unconfigured",
      model,
      answer: "This model is wired. Add CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN on the server to call it. The public desk does not store that token.",
    };
  }
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`,
    {
      method: "POST",
      headers: {
        authorization: `Bearer ${token}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        messages: [{ role: "user", content: message }],
      }),
    }
  );
  const payload = await response.json();
  if (!response.ok || payload.success === false) {
    return {
      mode: "error",
      model,
      answer: "Cloudflare did not return a completion.",
    };
  }
  const answer = payload.result?.response || payload.result?.text || "";
  return { mode: "cloudflare", model, answer: String(answer) };
}
