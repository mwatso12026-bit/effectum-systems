import { readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  gen,
  run,
  compose,
  LLM,
  mockLLM,
  info,
  interpretLog,
  Get,
  Put,
  interpretState,
} from "@effectumcore/effectum";
import { cloudflareComplete, knownModel } from "./providers.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export async function readJson(name) {
  switch (name) {
    case "team.json":
      return JSON.parse(await readFile(join(root, "data", "team.json"), "utf8"));
    case "work.json":
      return JSON.parse(await readFile(join(root, "data", "work.json"), "utf8"));
    case "systems.json":
      return JSON.parse(await readFile(join(root, "data", "systems.json"), "utf8"));
    case "offers.json":
      return JSON.parse(await readFile(join(root, "data", "offers.json"), "utf8"));
    default: {
      const unknown = name;
      throw new Error(`unknown desk file: ${unknown}`);
    }
  }
}

export async function loadDesk() {
  const [team, work, systems, offers] = await Promise.all([
    readJson("team.json"),
    readJson("work.json"),
    readJson("systems.json"),
    readJson("offers.json"),
  ]);
  return {
    company: team.company,
    members: team.members,
    work: work.items,
    systems: systems.systems,
    offers: offers.offers,
    models: ["mock", "@cf/deepseek-ai/deepseek-v4.1-flash-1214", "@cf/cloudflare/clef-2"],
  };
}

export async function runReceipt(message = "", model = "mock") {
  if (!knownModel(model)) throw new Error("unknown model");
  const prompt = String(message || "State the company and that this receipt was produced by the MIT harness.").slice(0, 500);
  if (model !== "mock") {
    const remote = await cloudflareComplete(model, prompt);
    return { company: "effectum-systems", harness: "@effectumcore/effectum", ...remote, log: [] };
  }
  const log = [];
  const program = gen(function* () {
    yield info("effectum-systems desk receipt");
    const step = yield Get();
    yield info(`step ${step}`);
    const answer = yield LLM({
      messages: [{ role: "user", content: prompt }],
    });
    yield info(String(answer));
    yield Put(step + 1);
    const next = yield Get();
    return { answer, next };
  });

  const interpreter = compose(
    compose(
      mockLLM([
        "effectum-systems runs this receipt on the public MIT harness. Private product source is not in this repository.",
      ]),
      interpretLog((level, message) => {
        log.push({ level, message });
      })
    ),
    interpretState(0)
  );

  const result = await run(program, interpreter);
  return {
    company: "effectum-systems",
    harness: "@effectumcore/effectum",
    mode: "mock",
    result,
    log,
  };
}
