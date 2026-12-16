import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { loadDesk, runReceipt } from "../src/receipt.mjs";

const claimPath = join(dirname(fileURLToPath(import.meta.url)), "..", "CLAIM.md");

const desk = await loadDesk();
const receipt = await runReceipt();

if (desk.company !== "effectum-systems") {
  throw new Error("desk company is not effectum-systems");
}
if (!Array.isArray(desk.systems) || desk.systems.length < 3) {
  throw new Error("desk is missing systems");
}
if (!receipt.result || receipt.log.length < 2) {
  throw new Error("receipt did not run on the harness");
}

const claim = await readFile(claimPath, "utf8");
if (!claim.includes("## What a Claim Receipt asserts")) {
  throw new Error("claim page is missing what the receipt asserts");
}
if (!claim.includes("## What a Claim Receipt does not assert")) {
  throw new Error("claim page is missing what the receipt does not assert");
}

console.log("effectum-systems check passed");
console.log(receipt.result.answer);
