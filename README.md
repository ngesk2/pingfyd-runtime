# crx-runtime

CRX is a deterministic replay kernel for PingFyd's evidence and knowledge systems. It provides a constitutional object model, canonical hashing, a DAG-validated commit service, and revocation and witness evidence, so small-business automation can be replayed and audited end to end.

**Status:** Solo project, early stage. CRX is built and maintained by [PingFyd](https://pingfyd.com), a one-person shop in Grand Junction, Colorado. The constitutional specification is frozen; the implementation is catching up to it. Claims here are limited to what this repository actually contains.

## What CRX is

Most systems treat their current state as the truth and their history as a log. CRX inverts that. History, recorded as append-only events, is the only authoritative substrate. Everything else (identity, lineage, state) is derived from that substrate under declared, versioned law, and can be reconstructed deterministically at any declared point in constitutional time.

The governing document is [`CRX_CONSTITUTION.md`](CRX_CONSTITUTION.md) (Document ID: CRX-CONST-KERNEL-3.5A, status FROZEN). It defines:

- **Eight axioms**, including identity determinism, lineage acyclicity, event append-only sovereignty, replay determinism, and policy primacy on mutation.
- **Five root authorities**: Identity, Lineage, Event Recording, Replay, and Policy. State is a derived authority; Witness and Canonicalization were eliminated as independent authorities and absorbed (Witness into Identity and Replay, Canonicalization into Identity).
- **Root facts**: Content, Identity, Lineage Edge, Event Occurrence, Policy Decision, and Claim. **Derived facts**: Witness and State Projection.
- **A minimum replay set**: the complete event sequence, artifact content for every referenced identity, identity law and policy law versions per era, the complete lineage edge set, recorded policy decisions, claims and their dispositions, persisted witness attestations, and a declared reconstruction boundary.

## Core mechanisms

- **Canonical hashing and identity.** Identity is a pure function of content under declared identity law. Canonicalization (normalization before hashing) is owned by the Identity authority, so identical content under identical law always yields identical identity.
- **DAG-validated commits.** Lineage is a directed acyclic graph. The Lineage authority verifies that proposed edges preserve acyclicity and uniqueness before they are recorded. The commit service lives in [`kernel/commit-service`](kernel/commit-service) (TypeScript, Express, and the `pg` driver).
- **Append-only events.** All events use the single canonical event envelope defined in [`CascadeProjects/events`](CascadeProjects/events). No competing event schemas are allowed. The required flow is: Event, Policy, Assignment, Execution, Validation, Replay Check, Audit Event.
- **Policy-gated mutation.** No mutation takes effect without an explicit, recorded policy decision. Revocation, in constitutional terms, is a recorded policy decision in the append-only record; history itself is never rewritten.
- **Witness evidence.** A witness attests that a binding between content, identity, and constitutional context holds. A witness verifies; it does not originate facts.
- **Replay integrity.** The [Replay Integrity workflow](.github/workflows/replay-integrity.yml) runs on every pull request and push to `main`. It installs the commit service inside the `runtime` submodule, runs the dependency validator and the replay test suite, and rejects forbidden patterns in the replay kernel (no `Date.now`, no `Math.random`, no `process.env`, no dynamic imports, no filesystem or HTTP libraries) so reconstruction stays deterministic.

## Repository layout

| Path | What it holds |
| --- | --- |
| `CRX_CONSTITUTION.md` | The frozen constitutional kernel specification (CRX-CONST-KERNEL-3.5A) |
| `AGENT.md` | The constitutional agent directive: authority hierarchy and execution law for this workspace |
| `kernel/commit-service` | The DAG-validated commit service (TypeScript) |
| `CascadeProjects/kernel` | Constitutional truth substrate: doctrine, invariants, contracts, decision records |
| `CascadeProjects/events` | The canonical event envelope and the event type catalogue |
| `CascadeProjects/infra` | Docker Compose infrastructure stack and the Postgres initialization script |
| `CascadeProjects/constitutional-extraction-lab` | Extraction comparisons and reports aligning the implementation to the constitution |
| `docs` | Project documentation, including the replay corpus and `docs/ARCHITECTURE.md` |
| `certification`, `tests`, `tools`, `reports` | Certification artifacts, test corpora, tooling, and generated reports |
| `runtime`, `vos`, `knowledge` | Git submodules carrying the runtime, the operating system layer, and the knowledge base |

## Running it

Prerequisites: Node.js 18 (the version CI uses) and Docker.

- **Replay kernel and database:** the root `docker-compose.yml` builds the replay kernel image and starts it beside Postgres 15.
- **Ledger stack:** `CascadeProjects/infra/docker-compose.yml` starts Postgres 16 with the constitutional schema from `CascadeProjects/infra/scripts/init-db.sql` (append-only `events`, `policy_evaluations`, `lineage_chains`, `replay_snapshots` with `state_hash`, `constitutional_violations`), plus Redis and the observability stack.
- **Commit service (development):** from `kernel/commit-service`, run `npm install` and then `npm run dev` (which starts `src/server.ts` under `ts-node`).

## Built on

Genuine credit to the projects this repository actually runs on, in the order the stack meets them:

- [PostgreSQL](https://www.postgresql.org/) (the GOAT): the ledger. Append-only events, policy evaluations, lineage chains, and replay snapshots all live in Postgres, in both compose stacks in this repo.
- [Node.js](https://nodejs.org/) and [TypeScript](https://www.typescriptlang.org/): the kernel and commit service runtime.
- [Express](https://expressjs.com/) and [node-postgres](https://node-postgres.com/): the commit service API and its database driver.
- [Redis](https://redis.io/): supporting infrastructure in the ledger stack.
- [Docker](https://www.docker.com/) and [GitHub Actions](https://github.com/features/actions): reproducible environments and the Replay Integrity gate.
- [Prometheus](https://prometheus.io/), [Grafana](https://grafana.com/), [Loki](https://grafana.com/oss/loki/), and [Tempo](https://grafana.com/oss/tempo/): the observability stack in `CascadeProjects/infra`.
- [Ollama](https://ollama.com/): local model serving in the infrastructure stack.

## Documentation

- [Architecture](docs/ARCHITECTURE.md): the constitutional architecture as the record states it
- [Roadmap](docs/ROADMAP.md): what is actually planned, each item traced to its source
- [Contributing](CONTRIBUTING.md): how to run the project and propose changes
- [Kernel README](CascadeProjects/kernel/README.md) and [Events README](CascadeProjects/events/README.md): the module-level documents

## License

No license file has been published for this repository yet. The commit service package declares ISC in its `package.json`; treat the repository as all rights reserved until a `LICENSE` file lands.
