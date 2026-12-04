# Contributing to pingfyd-runtime

CRX is a solo, early-stage project maintained by [PingFyd](https://pingfyd.com). Contributions are welcome, and the bar is specific: this is a deterministic system, and every change has to keep it one. Please read this file and the relevant parts of [`CRX_CONSTITUTION.md`](CRX_CONSTITUTION.md) before opening a pull request.

## Ground rules

These come from the repository's own constitutional documents, not from preference:

1. **Determinism is the product.** Same input, same canonical bytes, same hash, same reconstructed state. If a change makes any of those depend on wall-clock time, randomness, environment variables, iteration order, or network responses, it does not land.
2. **Reuse before create.** `AGENT.md` states this as primary law for this workspace: search the repository (schemas, engines, event systems, replay systems, policy systems) before adding a file or a parallel system. Duplicate event models, policy engines, or replay logic are rejected on sight.
3. **One event schema.** All events use the canonical event envelope in `CascadeProjects/events/canonical-event-envelope.json`. No competing event schemas.
4. **History is append-only.** Never rewrite, delete, or overwrite recorded events. Corrections are new events and recorded policy decisions.
5. **The constitution is frozen.** `CRX_CONSTITUTION.md` (CRX-CONST-KERNEL-3.5A) changes only through a constitutional amendment. Implementation that contradicts a root axiom is non-conformant, however convenient.

## Running the project

Prerequisites: Node.js 18 and Docker.

- Root stack (replay kernel plus Postgres 15): `docker compose up` at the repository root.
- Ledger stack (Postgres 16 with the constitutional schema, Redis, observability): `docker compose up` in `CascadeProjects/infra`. The schema is created by `CascadeProjects/infra/scripts/init-db.sql` on first start.
- Commit service in development: in `kernel/commit-service`, run `npm install`, then `npm run dev`.

## Proposing a change

1. Open an issue first for anything larger than a typo fix, and say which constitutional authority and fact class the change touches (Identity, Lineage, Event Recording, Replay, Policy, or the derived State layer).
2. Branch from `main`, keep the change bounded, and write commit messages that say what changed and why.
3. Open a pull request against `main` with the evidence listed below. The Replay Integrity workflow runs automatically on every pull request.

## The determinism rules a contribution must respect

The Replay Integrity workflow (`.github/workflows/replay-integrity.yml`) enforces these mechanically in the replay kernel, and reviewers apply the same standard everywhere else:

- No `Date.now` or `Math.random` in replay or reconstruction code. Time and randomness enter only as recorded event inputs.
- No `process.env` reads in the replay kernel. Configuration that affects reconstruction must be part of the recorded replay set.
- No dynamic imports, and no filesystem, HTTP, database, or cache libraries (`fs`, `axios`, `express`, `pg`, `redis`) inside the replay kernel. Replay consumes the recorded substrate, nothing live.
- Canonicalization changes are identity law changes. If you touch normalization, say so in the pull request title and expect the identity consequences to be reviewed as a constitutional matter.
- Lineage edges must keep the graph acyclic, with no duplicate parent edge for the same child.

## Evidence expectations

A pull request is reviewable when it carries its evidence:

- **Replay proof.** Show that reconstruction from the minimum replay set produces the same state hash before and after your change, or explain exactly which recorded facts change it and why that is intended.
- **What you verified.** Name the commands you ran and their outcomes (dependency validator, replay tests, compose stack boot, schema init). "It works" is not evidence; output is.
- **Scope honesty.** State what the change does not do. If a piece is stubbed, speculative, or untested, say so in the pull request body.
- **Constitutional trace.** If the change touches a root fact class or an authority boundary, cite the axiom or authority section it conforms to.

## Reporting bugs and requesting features

Use the issue templates. A useful bug report names the boundary that failed, the input, the expected deterministic result, and the actual result. A useful feature request names the constitutional problem it solves; feature count is explicitly not an optimization target in this repository (see `AGENT.md`).
