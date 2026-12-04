# CRX Architecture

This document describes the architecture exactly as the repository's own record states it. The governing source is `CRX_CONSTITUTION.md` (Document ID: CRX-CONST-KERNEL-3.5A, Phase 3.5A Constitutional Freeze, status FROZEN). Supporting sources are the kernel README in `CascadeProjects/kernel`, the events README in `CascadeProjects/events`, the database initialization script in `CascadeProjects/infra/scripts/init-db.sql`, and the Replay Integrity workflow in `.github/workflows/replay-integrity.yml`. Where the record is silent, this document says so rather than inventing a component.

## The eight axioms

1. **Identity Determinism.** Identical content under identical identity rules yields identical identity. Identity assignment is a pure function of content and declared identity law.
2. **Lineage Acyclicity.** Lineage forms a directed acyclic graph. No artifact may be its own ancestor, and no duplicate parent edge may exist for the same child.
3. **Event Append-Only Sovereignty.** Constitutional history is recorded exclusively through append-only events. Past events are never altered, deleted, or overwritten.
4. **Replay Determinism.** Given the minimum replay set and a bounded point in constitutional time, state reconstruction is deterministic. Two independent reconstructions yield identical constitutional facts.
5. **Policy Primacy on Mutation.** No constitutional mutation may take effect without an explicit, recorded policy decision authorizing it.
6. **State Is Derived, Not Authoritative.** State is a projection of recorded events, lineage, and policy decisions. State never overrides its substrate.
7. **Separation of Recording and Reconstruction.** Recording what happened and reconstructing what it means are distinct constitutional acts. Neither may silently subsume the other.
8. **Witness Is Verification, Not Origin.** A witness attests that a binding between content, identity, and constitutional context holds. A witness does not create content, identity, lineage, or policy.

## Root concepts

- **Actor:** an entity capable of initiating a constitutional occurrence. Primitive; not an identity, an artifact, or a permission grant.
- **Artifact:** durable constitutional content whose identity is deterministically derivable from its content under identity law.
- **Claim:** a propositional assertion about constitutional reality that requires evaluation before it may alter durable state.
- **Event:** an immutable, ordered record that something occurred at a point in constitutional time, including who acted, what act occurred, and what inputs were involved.
- **Witness:** a verifiable attestation that a specific binding holds between content, identity, lineage position, or event sequence at the time of attestation.
- **Lineage:** the directed acyclic set of derivation relationships among artifacts.
- **State:** the set of constitutional facts held to be current at a bounded point in time, produced by applying policy and reconstruction law to recorded history.
- **Policy:** the body of constitutional rules governing whether a proposed mutation may be recorded, and under what constraints.

## Authorities

The constitution assigns exactly one owner per concern (constitutional rule of one):

| Authority | Status | Owns |
| --- | --- | --- |
| Identity | Root | Content normalization law (canonicalization), identity assignment law, identity verification, identity equality judgment |
| Lineage | Root | Parent and child derivation relationships, DAG legality, ancestry queries, fork detection at the lineage layer |
| Event Recording | Root | Constitutional occurrence capture, the append-only event sequence, event immutability, temporal ordering |
| Replay | Root | Deterministic reconstruction law, integrity verification during reconstruction, divergence detection, replay proof |
| Policy | Root | Mutation authorization rules, constraint evaluation, policy versioning, disposition of claims |
| State | Derived | Definition of current facts, state boundary selection, invalidation of stale projections. Creates no root facts; consumes replay output only |

Two candidate authorities were eliminated by the constitution's own elimination test:

- **Witness** was absorbed by Identity (creation of identity proofs) and Replay (verification of attestations against reconstructed substrate). Witness facts exist; a witness authority does not.
- **Canonicalization** was absorbed by Identity. Normalization is the phase of identity assignment that precedes fingerprinting, not a separate jurisdiction.

## Fact taxonomy

| Fact | Root or derived | Persisted or transient | Created by |
| --- | --- | --- | --- |
| Content | Root | Persisted | Actor action recorded as event, subject to policy |
| Identity | Root | Persisted | Identity authority |
| Lineage Edge | Root | Persisted | Lineage authority upon authorized event |
| Event Occurrence | Root | Persisted | Event Recording authority |
| Policy Decision | Root | Persisted | Policy authority |
| Claim | Root (fact class retained under the event and policy substrate) | Persisted | Actor submission, disposed by Policy |
| Witness | Derived | Persisted when recorded as attestation; transient during replay verification | Identity (generation); Replay (verification outcome) |
| State Projection | Derived | Transient by default; persisted only as a non-authoritative cache or snapshot marked derived | State authority via Replay |

## The kernel equation

The constitution states constitutional reality at a boundary T as:

```text
Constitutional Reality at boundary T =
  Replay(
    Events, Lineage, Content, IdentityLaw, PolicyLaw,
    PolicyDecisions, Claims, Witnesses
  ) -> StateProjection at T
```

And the law sequence as: record occurrences, validate lineage, authorize by policy, assign identity, reconstruct deterministically, project state.

## The minimum replay set

Replay determinism is defined against a closed set. Nothing outside it may influence reconstruction:

1. The complete append-only event sequence, with the actor for each occurrence
2. All artifact content, or content-addressed retrievals, for referenced identities
3. The identity law version for each constitutional era
4. The complete lineage edge set
5. The policy law version for each constitutional era
6. All recorded policy decisions
7. All claims and their dispositions
8. Persisted witness attestations, when durably recorded
9. A declared reconstruction boundary

Explicitly excluded: state projections, ephemeral caches and agent context, narrative summaries, transport metadata not recorded as constitutional events, and implementation-specific storage coordinates.

## Constitutional invariants

1. Identity is deterministic under declared law
2. Lineage is a DAG
3. Events are append-only and sovereign
4. Replay is deterministic at any declared boundary
5. No mutation without a recorded policy decision
6. State never overrides substrate
7. Recording and reconstruction remain separated
8. Witness verifies; it does not originate
9. Derived facts are reproducible from root facts and law
10. Projections are non-authoritative unless revalidated by replay

## The event system

All events use the single canonical event envelope defined in `CascadeProjects/events/canonical-event-envelope.json`; no competing event schemas are allowed. The events README catalogues four families: constitutional events (`policy_evaluation`, `constitutional_violation`, `policy_update`), runtime events (`agent_execution`, `tool_invocation`, `workflow_start`, `workflow_complete`), repository events (`repo_change`, `commit_created`, `branch_created`, `pr_created`), and lineage events (`lineage_append`, `replay_validation`, `audit_event`).

The required execution path is: Event, Policy, Assignment, Execution, Validation, Replay Check, Audit Event. Agents may analyze, classify, summarize, propose, validate, repair, generate diffs, and generate tests. Agents may not mutate canonical truth directly, bypass policy, fabricate lineage, overwrite history, or bypass replay validation. In the words of the events README: agents do not own truth; events own truth.

The kernel README states the same substrate from the module side. Its primitives are Provenance (what happened), Claim (what is asserted), Decision (what was accepted), Fact (what is currently true), and Rule (what constrains truth), organized under `doctrine`, `invariants`, `contracts`, and `decisions` directories.

## Persistence mapping

`CascadeProjects/infra/scripts/init-db.sql` maps the constitution onto Postgres tables:

| Table | Constitutional role |
| --- | --- |
| `events` | The append-only event sequence. Carries `event_type`, `actor_id`, a JSONB `payload`, a JSONB `lineage` document constrained to carry `parent_event_ids`, and the `policy_version` in force |
| `policy_evaluations` | Policy decisions: one row per event and policy, with decision (`allow`, `deny`, `modify`) and recorded reasoning |
| `lineage_chains` | Lineage chains for fast replay, root event to leaf event with chain depth |
| `replay_snapshots` | State projections persisted as snapshots, each carrying a `state_hash` (the reconstruction fingerprint) beside the event it was taken at |
| `constitutional_violations` | Recorded violations with severity and remediation status |
| `agent_executions` | Runtime execution records, kept outside constitutional truth as the events README requires |

The root `docker-compose.yml` runs the replay kernel beside Postgres 15; the `CascadeProjects/infra` compose file runs Postgres 16 with this schema plus Redis and the Prometheus, Grafana, Loki, and Tempo observability stack.

## Replay integrity in CI

`.github/workflows/replay-integrity.yml` runs on pull requests and pushes to `main` and `master`, on Node 18. It installs dependencies in `runtime/kernel/commit-service` (inside the `runtime` submodule), runs the dependency validator over `runtime/replay`, runs the replay test suite, and scans the replay kernel for forbidden patterns: imports of `express`, `pg`, `redis`, `axios`, or `fs`, any `process.env` access, `Date.now`, `Math.random`, and dynamic imports. The scan is Axiom 4 enforced mechanically: reconstruction code may not reach for live time, randomness, environment, or external systems.

## Scope note on tenant isolation

PingFyd's published description of its own work speaks of tenant-isolated business graphs. The CRX constitution itself defines no tenant primitive: it governs one constitutional history, and its isolation boundaries are the authority jurisdictions above. Tenant isolation is therefore an application-layer concern for systems built on this kernel, not a mechanism this document can attribute to the kernel. It is recorded here as out of kernel scope, exactly so that no reader mistakes it for a constitutional guarantee.

## Conformance

The constitution's freeze declaration binds all extraction, migration, replay implementation, repository restructuring, and infrastructure work in this repository: any implementation that violates a root axiom, or merges eliminated authorities without constitutional amendment, is non-conformant.
