# Roadmap

Every item on this page traces to something in the repository record or to an explicit note from the project owner. Nothing here is speculative, and nothing is presented as committed beyond what its source says. CRX is a solo, early-stage project; this roadmap is short because the record is short.

## Name under review

The repository name `pingfyd-runtime` is under review by its owner. No replacement name has been chosen and no rename is scheduled. Until the owner decides, the name stays.
Source: owner note, recorded with the documentation pass of December 2026.

## Documentation build-out (this pass)

The repository carried a 13-byte placeholder README and no contributor-facing documentation. This pass adds:

- A full top-level `README.md`
- `CONTRIBUTING.md`, including the determinism rules and evidence expectations
- Issue templates under `.github/ISSUE_TEMPLATE`
- `docs/ARCHITECTURE.md`, drawn from `CRX_CONSTITUTION.md` and the module documents
- This roadmap

Source: the state of the tree before this pass (README of 13 bytes; no `CONTRIBUTING.md`; no `.github/ISSUE_TEMPLATE` directory), verified through the GitHub API.

## Tree hygiene for committed tool state

The tracked tree holds 2,198 entries, and a large share of them are tool state and generated output rather than source:

- `.cursor` holds 169 entries: Cursor agent transcripts and MCP tool definitions from a local workspace
- `.docker` holds 29 entries: Docker Desktop buildx and configuration state
- `kernel/commit-service/node_modules` holds 1,561 entries of installed dependencies
- There is no `.gitignore` at the repository root (`CascadeProjects` has its own)

Tracked as a good first issue. The fix is ignore rules plus removal from tracking, with the Replay Integrity workflow as the check that nothing load-bearing was removed.
Source: full recursive tree listing via the GitHub API at the time of this pass; counts above are from that listing.

## Replay Integrity workflow coverage

The Replay Integrity workflow installs and tests code inside the `runtime` submodule (`runtime/kernel/commit-service`, `runtime/replay`). The repository also carries a top-level `kernel/commit-service`. How the top-level commit service and the submodule copy relate, and whether CI should cover the top-level tree, is an open question in the record, not a settled design.
Source: `.github/workflows/replay-integrity.yml` working directories, read against the top-level tree.

## License file

The repository has no `LICENSE` file, and the GitHub API reports no detected license. The commit service package declares ISC in `kernel/commit-service/package.json`. Publishing a license file requires the owner's confirmation of the license choice.
Source: repository metadata and `kernel/commit-service/package.json`.

## Already on the tracker

Issue #1, "kernel: Phase 1 - Add PostgreSQL ledger, persistence layers, event logging, and audit endpoints", is the standing implementation item and predates this roadmap. The schema side of that work exists in `CascadeProjects/infra/scripts/init-db.sql`; the issue remains open and is not duplicated here.
Source: the repository issue tracker.

## Not on this roadmap

Anything without a source in the record: no dates, no version promises, no feature list beyond the items above. When the record grows, this page grows with it.
