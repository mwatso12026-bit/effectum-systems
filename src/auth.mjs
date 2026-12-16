import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "..", "data");
const accountsPath = join(dataDir, "accounts.json");
const secretPath = join(dataDir, "session-secret");
const loginPath = join(dataDir, "LOCAL-LOGIN.txt");

function sign(secret, value) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

async function sessionSecret() {
  try {
    return await readFile(secretPath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    const secret = randomBytes(32);
    await writeFile(secretPath, secret, { flag: "wx" });
    return secret;
  }
}

export async function ensureOwner() {
  try {
    await readFile(accountsPath, "utf8");
    return;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const password = randomBytes(9).toString("base64url");
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32);
  const accounts = {
    users: [
      {
        handle: "mwatso12026-bit",
        role: "owner",
        salt: salt.toString("base64url"),
        hash: hash.toString("base64url"),
      },
    ],
  };
  await writeFile(accountsPath, JSON.stringify(accounts, null, 2), { flag: "wx" });
  await writeFile(
    loginPath,
    "handle: mwatso12026-bit\npassword: " + password + "\nThis file is local. Do not commit it.\n",
    { flag: "wx" }
  );
  console.log("owner login written to data/LOCAL-LOGIN.txt");
}

async function accounts() {
  return JSON.parse(await readFile(accountsPath, "utf8"));
}

export async function login(handle, password) {
  const file = await accounts();
  const user = file.users.find((item) => item.handle === handle);
  if (!user) return null;
  const actual = Buffer.from(user.hash, "base64url");
  const given = scryptSync(String(password), Buffer.from(user.salt, "base64url"), 32);
  if (actual.length !== given.length || !timingSafeEqual(actual, given)) return null;
  const secret = await sessionSecret();
  const payload = Buffer.from(JSON.stringify({
    handle: user.handle,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  })).toString("base64url");
  return `${payload}.${sign(secret, payload)}`;
}

export async function readSession(cookieHeader) {
  const pair = String(cookieHeader || "")
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("desk="));
  if (!pair) return null;
  const token = pair.slice(5);
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const payload = token.slice(0, dot);
  const mac = token.slice(dot + 1);
  const secret = await sessionSecret();
  const expected = sign(secret, payload);
  const left = Buffer.from(mac);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  if (!session.exp || session.exp < Date.now()) return null;
  return { handle: session.handle, role: session.role };
}
