<div align="center">

# pingfyd-runtime

**A deterministic replay kernel for PingFyd's evidence and knowledge systems.**

[pingfyd.com](https://pingfyd.com) · [Architecture](docs/ARCHITECTURE.md) · [Roadmap](docs/ROADMAP.md) · [Contributing](CONTRIBUTING.md) · [Sponsor](https://github.com/sponsors/piging2)

</div>

## What it is

A constitutional replay kernel: every commit is evidence, and the system is built to be replayed and audited rather than trusted on assertion. The frozen object model defines seven concepts: Identity, Object, Placement, Host, Owner, Revocation, Witness.

## Checks that run today

- **Credential gate**: runs on every push and pull request and fails the build on credential-shaped content in the tree. It is green on main and has a live fire proof of record: a synthetic test pattern on a throwaway branch failed the gate while main passed.
- **Replay test suite**: the kernel's replay checks live with the commit service under `kernel/commit-service`. The Replay Integrity workflow's path repair is in progress on the project's own board; until it lands, run the suite locally from that directory after `npm ci`.

## What's inside

- `kernel/commit-service`: commit service with canonical hashing and DAG validation.
- `constitutional/` and `CRX_CONSTITUTION.md`, `CRX_OBJECT_MODEL.md`, `CRX_ARCHITECTURE_AND_DEPLOYMENT.md`, `CRX_OPERATOR_RUNTIME.md`, `CRX_PROOFS_AND_AUDIT.md`: the governing documents.
- `certification/`: certification evidence for the kernel hardening work.
- `agents/`, `ai-stack/`, `docs/`, `tests/`: agent and AI-stack material, documentation, and tests.

## Principles

- One constitutional owner per capability.
- Evidence before claims: a commit is evidence; a claim is not.
- Deterministic replay: same inputs, same outputs, same hash.

## Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the system design, the canonical hashing and commit model, and the replay guarantees.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md) for what is frozen, what is in progress, and what comes next.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). New contributors can start with issues labeled [good first issue](https://github.com/ngesk2/pingfyd-runtime/labels/good%20first%20issue).

## Status

Solo, early-stage, built in the open. The first public prerelease, v0.1.0, is published; see Releases. Start with CRX_CONSTITUTION.md and docs/.

## Support the work

We build in the open, and we welcome support so we can keep helping the open source ecosystem. A star or sponsorship goes a long way.

**[Sponsor PingFyd](https://github.com/sponsors/piging2)** · **[pingfyd.com](https://pingfyd.com)**
