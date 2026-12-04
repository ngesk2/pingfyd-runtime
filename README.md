# pingfyd-runtime
Deterministic replay kernel for PingFyd's evidence and knowledge systems.
## What it is
A constitutional replay kernel: every commit is evidence, and the system is built to be replayed and audited rather than trusted on assertion. The frozen object model defines seven concepts: Identity, Object, Placement, Host, Owner, Revocation, Witness.
## What's inside
- kernel/commit-service: commit service with canonical hashing and DAG validation.
- constitutional/ and CRX_CONSTITUTION.md, CRX_OBJECT_MODEL.md, CRX_ARCHITECTURE_AND_DEPLOYMENT.md, CRX_OPERATOR_RUNTIME.md, CRX_PROOFS_AND_AUDIT.md: the governing documents.
- certification/: certification evidence for the kernel hardening work.
- agents/, ai-stack/, docs/, tests/: agent and AI-stack material, documentation, and tests.
## Principles
- One constitutional owner per capability.
- Evidence before claims: a commit is evidence; a claim is not.
- Deterministic replay.
## Status
Early-stage, single-author work. No releases published yet. Start with CRX_CONSTITUTION.md and docs/.
