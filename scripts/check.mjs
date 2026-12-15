import { loadDesk, runReceipt } from "../src/receipt.mjs";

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

console.log("effectum-systems check passed");
console.log(receipt.result.answer);
