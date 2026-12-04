# pingfyd-runtime

Deterministic replay kernel for PingFyd's evidence and knowledge systems.

## What it is

A constitutional replay kernel: every commit is evidence, and the system is built to be replayed and audited rather than trusted on assertion. The frozen object model defines seven concepts: Identity, Object, Placement, Host, Owner, Revocation, Witness.

## Quickstart

Prerequisites: Node.js 18.

Run the replay test suite, the check used by the Replay Integrity workflow:

```bash
git clone https://github.com/ngesk2/pingfyd-runtime.git
cd pingfyd-runtime
cd runtime/kernel/commit-service
npm ci
npm run replay:test
```

From the repository root, run the dependency guard:

```bash
npx ts-node tools/dependency-guard/dependency-validator.ts runtime/replay
```

There is no package.json at the repository root and no demo app. The runnable check is the replay test suite above.

## What's inside

- kernel/commit-service: commit service with canonical hashing and DAG validation.
- constitutional/ and CRX_CONSTITUTION.md, CRX_OBJECT_MODEL.md, CRX_ARCHITECTURE_AND_DEPLOYMENT.md, CRX_OPERATOR_RUNTIME.md, CRX_PROOFS_AND_AUDIT.md: the governing documents.
- certification/: certification evidence for the kernel hardening work.
- agents/, ai-stack/, docs/, tests/: agent and AI-stack material, documentation, and tests.

## Principles

- One constitutional owner per capability.
- Evidence before claims: a commit is evidence; a claim is not.
- Deterministic replay.

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the system design, the canonical hashing and commit model, and the replay guarantees.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md) for what is frozen, what is in progress, and what comes next.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). New contributors can start with issues labeled [good first issue](https://github.com/ngesk2/pingfyd-runtime/labels/good%20first%20issue).

## Status

Project status: solo, early-stage, built in the open.

Early-stage, single-author work. The first public prerelease, v0.1.0, is published; see Releases. Start with CRX_CONSTITUTION.md and docs/.
