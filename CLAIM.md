# Claim Receipt

A Claim Receipt is a record of one named check. It says which program ran, which interpreter ran it, and whether that check's own assertions held.

It is evidence of that check. It is not a review of a private repository.

## What a Claim Receipt asserts

The public desk check (`npm run check` and `POST /api/receipt` with the mock interpreter) asserts all of the following:

- The desk company name is `effectum-systems`.
- The desk lists the public systems.
- One sealed effect program from `@effectumcore/effectum` finished under the mock interpreter (`gen`, `run`, `compose`, `mockLLM`, `interpretLog`, `Get`, `Put`).
- The receipt includes the effect log from that run and the mock answer.
- That mock run did not call a model provider.

On the MIT harness, a fixture command asserts only what that command prints for the fixture file you gave it. The OxDeAI verifier can assert signature, time, binding, and Merkle chain head on a fixture. `effectum-audit-lite` can assert Merkle integrity of the fixture entries it was given. Those commands do not read a customer's job logs.

## What a Claim Receipt does not assert

- It does not assert that Effectum Pro, Effectum Commercial, or Token Time Machine source was reviewed.
- It does not assert that a customer's real agent log is intact. Merkle integrity and spot replay on those logs are Effectum Pro.
- It does not assert that a model answer is true.
- It does not assert that a deploy happened, a payment cleared, or a person approved a merge.
- It does not assert that this page, a status board, or a README replaces reading the repository the receipt names.
- A mock receipt does not assert a cryptographic audit of live traffic.

## How to read one

Pass means the named check finished and its assertions held. Fail means that check did not. The receipt names the check. A pass of the desk mock is not a pass of a Pro audit.

`effectum-check`, the pull-request gate that posts this receipt on a pull request, is not built yet. When it exists, the receipt will name the command it ran.
