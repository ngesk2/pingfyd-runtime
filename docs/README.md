# Documentation

Start here for the documentation in this folder. The repository README is the entry point; the governing constitutional documents live at the repository root.

## Repository and runtime

- [ARCHITECTURE.md](ARCHITECTURE.md): Architecture: the repository kernel (Part I) and the deployed PingFyd runtime system (Part II), with replay guarantees and deployment boundaries.
- [SETUP.md](SETUP.md): Setup and run: the deployment form of the serving stack, its configuration and credential residences (names only), and how a deployment is verified.
- [REPLAY-CORPUS.md](REPLAY-CORPUS.md): Replay corpus: curated replay scenarios and their expected outcomes, used to check replay determinism.
- [ROADMAP.md](ROADMAP.md): Roadmap: the frozen baseline, priorities, and phased delivery from the constitutional freeze to the v0.1.0 prerelease and beyond.

## Constitutional and agent documents (repository root)

- [CRX_CONSTITUTION.md](../CRX_CONSTITUTION.md): The CRX Constitutional Kernel Specification; constitutional law only, frozen as Phase 3.5A.
- [AGENT.md](../AGENT.md): The CRX-RUNTIME Constitutional Agent Directive, the canonical root instruction and supreme law for all agent execution.

## CascadeProjects

- [CascadeProjects/README.md](../CascadeProjects/README.md): Introduces CRX as a replayable constitutional cognition substrate, and states what it is not.
- [CascadeProjects/kernel/README.md](../CascadeProjects/kernel/README.md): The constitutional kernel: its foundational primitives (Provenance, Claim, Decision, Fact, Rule) and kernel structure.
- [CascadeProjects/events/README.md](../CascadeProjects/events/README.md): The events module: the canonical event envelope rule and the event type catalogue.
- [CascadeProjects/events/canonical-event-envelope.json](../CascadeProjects/events/canonical-event-envelope.json): The single canonical event schema for all constitutional events; no competing event schemas are allowed.

See the [repository README](../README.md) for the project entry point.
