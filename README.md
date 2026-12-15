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

## Run the desk

```bash
npm ci
npm start
```

Open http://127.0.0.1:4317

```bash
npm run check
```

The check runs one mock receipt through the sealed effect algebra. It does not call a model provider.

## GitLab

No GitLab project exists yet. When one is created in `mwatso12026-bit-group`, `.gitlab-ci.yml` runs `npm run check` on Node 22. The pipeline tests. It does not deploy and it does not run agents.

## License

The desk in this repository is MIT. Effectum Pro, Effectum Commercial, and Token Time Machine keep their own licenses.
