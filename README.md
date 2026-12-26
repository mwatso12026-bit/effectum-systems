# effectum-systems

Public company desk for **effectum-systems**. This repository is the forward-facing place for team and dev work. It runs on the MIT harness [`@effectumcore/effectum`](https://www.npmjs.com/package/@effectumcore/effectum). It does not contain Effectum Pro or Token Time Machine source.

## Systems

| System | What is public |
| --- | --- |
| Effectum | [github.com/mwatso12026-bit/Effectum](https://github.com/mwatso12026-bit/Effectum) |
| Effectum Pro | [effectum-pro.com](https://effectum-pro.com) — private source, local runtime |
| Token Time Machine | [tokentimemachine.com](https://tokentimemachine.com) — private source, local disk brain |
| Effectum Commercial | Hosted line. Not a deployed service yet. |

Official marks live in `public/brand/`.

Discord: https://discord.gg/ks885tT5Z

## Run the desk

```bash
npm ci
npm start
```

Open http://127.0.0.1:4317

Anyone can read the offers. Team login is required for the code bench. The first local owner password is written to `data/LOCAL-LOGIN.txt` and is not committed. Cloudflare models `@cf/deepseek-ai/deepseek-v4.1-flash-1214` and `@cf/cloudflare/clef-2` are selectable. They run only when `CLOUDFLARE_ACCOUNT_ID` and `CLOUDFLARE_API_TOKEN` are set in the server environment.

```bash
npm run check
```

The check runs one mock receipt through the sealed effect algebra. It does not call a model provider.

## Claim Receipt

[CLAIM.md](CLAIM.md) is the public statement of what a desk receipt asserts and what it does not. The same text is on the desk at `/claim`. `effectum-check` is not built yet.

## GitLab

The private GitLab project is [mwatso12026-bit-group/effectum-systems](https://gitlab.com/mwatso12026-bit-group/effectum-systems). `.gitlab-ci.yml` runs `npm run check` on Node 22. The pipeline tests. It does not deploy and it does not run agents. GitHub remains the public desk.

## License

The desk in this repository is MIT. Effectum Pro, Effectum Commercial, and Token Time Machine keep their own licenses.
