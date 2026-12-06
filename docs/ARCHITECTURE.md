# Architecture

This document is the repository's single architecture document, in two
parts. Part I describes the kernel this repository carries, exactly as
the repository's own record states it. Part II describes the deployed
PingFyd runtime system built on that kernel, at system scope. Each part
names its own governing sources, and where the two layers assign a term
differently, each part states its own layer's assignment rather than
averaging the two.

## Part I: The repository kernel

The governing source is `CRX_CONSTITUTION.md` (Document ID: CRX-CONST-KERNEL-3.5A, Phase 3.5A Constitutional Freeze, status FROZEN). Supporting sources are the kernel README in `CascadeProjects/kernel`, the events README in `CascadeProjects/events`, the database initialization script in `CascadeProjects/infra/scripts/init-db.sql`, and the Replay Integrity workflow in `.github/workflows/replay-integrity.yml`. Where the record is silent, this document says so rather than inventing a component.

### The eight axioms

1. **Identity Determinism.** Identical content under identical identity rules yields identical identity. Identity assignment is a pure function of content and declared identity law.
2. **Lineage Acyclicity.** Lineage forms a directed acyclic graph. No artifact may be its own ancestor, and no duplicate parent edge may exist for the same child.
3. **Event Append-Only Sovereignty.** Constitutional history is recorded exclusively through append-only events. Past events are never altered, deleted, or overwritten.
4. **Replay Determinism.** Given the minimum replay set and a bounded point in constitutional time, state reconstruction is deterministic. Two independent reconstructions yield identical constitutional facts.
5. **Policy Primacy on Mutation.** No constitutional mutation may take effect without an explicit, recorded policy decision authorizing it.
6. **State Is Derived, Not Authoritative.** State is a projection of recorded events, lineage, and policy decisions. State never overrides its substrate.
7. **Separation of Recording and Reconstruction.** Recording what happened and reconstructing what it means are distinct constitutional acts. Neither may silently subsume the other.
8. **Witness Is Verification, Not Origin.** A witness attests that a binding between content, identity, and constitutional context holds. A witness does not create content, identity, lineage, or policy.

### Root concepts

- **Actor:** an entity capable of initiating a constitutional occurrence. Primitive; not an identity, an artifact, or a permission grant.
- **Artifact:** durable constitutional content whose identity is deterministically derivable from its content under identity law.
- **Claim:** a propositional assertion about constitutional reality that requires evaluation before it may alter durable state.
- **Event:** an immutable, ordered record that something occurred at a point in constitutional time, including who acted, what act occurred, and what inputs were involved.
- **Witness:** a verifiable attestation that a specific binding holds between content, identity, lineage position, or event sequence at the time of attestation.
- **Lineage:** the directed acyclic set of derivation relationships among artifacts.
- **State:** the set of constitutional facts held to be current at a bounded point in time, produced by applying policy and reconstruction law to recorded history.
- **Policy:** the body of constitutional rules governing whether a proposed mutation may be recorded, and under what constraints.

### Authorities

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

### Fact taxonomy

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

### The kernel equation

The constitution states constitutional reality at a boundary T as:

```text
Constitutional Reality at boundary T =
  Replay(
    Events, Lineage, Content, IdentityLaw, PolicyLaw,
    PolicyDecisions, Claims, Witnesses
  ) -> StateProjection at T
```

And the law sequence as: record occurrences, validate lineage, authorize by policy, assign identity, reconstruct deterministically, project state.

### The minimum replay set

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

### Constitutional invariants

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

### The event system

All events use the single canonical event envelope defined in `CascadeProjects/events/canonical-event-envelope.json`; no competing event schemas are allowed. The events README catalogues four families: constitutional events (`policy_evaluation`, `constitutional_violation`, `policy_update`), runtime events (`agent_execution`, `tool_invocation`, `workflow_start`, `workflow_complete`), repository events (`repo_change`, `commit_created`, `branch_created`, `pr_created`), and lineage events (`lineage_append`, `replay_validation`, `audit_event`).

The required execution path is: Event, Policy, Assignment, Execution, Validation, Replay Check, Audit Event. Agents may analyze, classify, summarize, propose, validate, repair, generate diffs, and generate tests. Agents may not mutate canonical truth directly, bypass policy, fabricate lineage, overwrite history, or bypass replay validation. In the words of the events README: agents do not own truth; events own truth.

The kernel README states the same substrate from the module side. Its primitives are Provenance (what happened), Claim (what is asserted), Decision (what was accepted), Fact (what is currently true), and Rule (what constrains truth), organized under `doctrine`, `invariants`, `contracts`, and `decisions` directories.

### Persistence mapping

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

### Replay integrity in CI

`.github/workflows/replay-integrity.yml` runs on pull requests and pushes to `main` and `master`, on Node 18. It installs dependencies in `runtime/kernel/commit-service` (inside the `runtime` submodule), runs the dependency validator over `runtime/replay`, runs the replay test suite, and scans the replay kernel for forbidden patterns: imports of `express`, `pg`, `redis`, `axios`, or `fs`, any `process.env` access, `Date.now`, `Math.random`, and dynamic imports. The scan is Axiom 4 enforced mechanically: reconstruction code may not reach for live time, randomness, environment, or external systems.

### Scope note on tenant isolation

PingFyd's published description of its own work speaks of tenant-isolated business graphs. The CRX constitution itself defines no tenant primitive: it governs one constitutional history, and its isolation boundaries are the authority jurisdictions above. Tenant isolation is therefore an application-layer concern for systems built on this kernel, not a mechanism this document can attribute to the kernel. It is recorded here as out of kernel scope, exactly so that no reader mistakes it for a constitutional guarantee.

The system layer above the kernel is Part II of this document. Tenant isolation is implemented at that layer and was verified against the serving stack on 2026-12-03; the proof reads stand in Part II, in the section on tenant isolation as proven.

### Conformance

The constitution's freeze declaration binds all extraction, migration, replay implementation, repository restructuring, and infrastructure work in this repository: any implementation that violates a root axiom, or merges eliminated authorities without constitutional amendment, is non-conformant.

## Part II: The deployed PingFyd runtime

Layer note. Part I records the kernel constitution (CRX-CONST-KERNEL-3.5A, FROZEN) eliminating Witness and Canonicalization as authorities inside the kernel, absorbed by Identity and Replay. This part records the deployed system's machinery naming a canonicalization authority and a witness authority among its eleven authorities of record, and canonicalization with its hash as the system primitive P2 (source: PRIMITIVES-OF-RECORD-20261126.md, cited in this part's Sources). These are assignments at different layers, each stated as its own governing record states it; neither amends the other.

This part describes the PingFyd runtime as it actually stands:
what the system is, which parts of it are not allowed to fork, how a
write travels, how a read travels, and how the deployed system is
verified. Every factual claim carries its source in the Sources
section at the end of this part. Claims the record does not support do not appear
here.

### What the system is

The runtime is a deterministic evidence and knowledge system. Source
truth lives in one append-only claim journal (the `ping_events` table
in the Postgres database `ping_runtime`). Everything else is derived
truth: missions, projections, embeddings, and search indexes are
rebuildable from the journal, and a derived store is never a second
residence for truth. A fact enters the system through exactly one
admission gate, is canonicalized and hashed by exactly one authority,
and is projected into the retrieval store through exactly one access
authority. The design rule underneath all of it: every important
capability has one constitutional owner, and declared authority must
match actual capability ownership. Enforcement, not naming,
establishes sovereignty.

### The nine primitives

Nine parts of the system are fenced from replacement entirely. They
may be strengthened and given better consumers; they are never cloned
over, swapped for a better implementation, or deleted as redundant.
Changes to a primitive move as determinations, with the old form
preserved and citable.

- P1, Identity. One authority mints every identifier the system
  trusts: spine event ids, object ids derived from canonical hash,
  tenant and mission ids in their ruled forms. Two minting
  implementations would produce two universes that cannot be merged
  after the fact.
- P2, Canonicalization, with its hash. One serializer defines the
  bytes; one hash function (canonical-bytes-sha256/1) turns bytes
  into identity. A second serializer or hash defines competing truth
  about what a thing is, and every downstream proof forks silently.
- P3, Events, claims, and the claim journal. The append-only journal
  is the source truth of what happened. An event exists because it
  is in the journal, with its payload. The append-only enforcement
  at the database layer is part of the primitive.
- P4, Evidence and the certificate/witness pair. One store mints
  certified objects; the verification authority verifies and mints
  nothing; a witness binds to the identity pair of record. Two
  minting paths would make certificates incomparable.
- P5, Lineage. Provenance is carried on the object and the event,
  never reconstructed after the fact. A lineage implementation that
  infers or backfills provenance manufactures history, which is
  worse than none.
- P6, Replay and determinism. Canonical state is reproducible from
  source truth through the ruled authorities, byte for byte where
  the constitution requires it. Replay is the only mechanism that
  can prove a derived truth still follows from its sources.
- P7, Namespace binding and the tenant boundary. One binder decides
  which source may write which namespace; the resolved map is the
  enforced map; a caller-provided tenant identity is never trusted.
  A second binder is a second policy for whose data is whose.
- P8, The authority machinery itself, described in the next section.
- P9, Admission. The verdict-class admission check on the emit path
  (shape, binding, type, governance, in that order, fail-closed) is
  a primitive, not gateway plumbing. Admission is where source truth
  is decided; a second admission decision is a second definition of
  what may become true.

Everything outside the nine (execution and orchestration state,
projections and embeddings, observation transport, the HTTP surface,
generated registries, search and ranking, and every hand-rolled
commodity around the primitives) is replaceable, under one
condition: a replacement lands only when its behavior is proven
against the primitive it consumes, and deletion follows proof of
deadness, never precedes it.

### The eleven authorities and what enforcement means

The authority machinery holds eleven authorities of record:
identity, canonicalization, hash, evidence, observation,
configuration, knowledge, replay, projection, witness, and
constitutional. Each capability has exactly one owner.

A candidate component is tested against a primitive with three
questions, in order. Capability: can it independently exercise the
primitive's capability, or define competing truth in its domain? If
yes, it is a second implementation, a sovereignty breach, whatever
its quality. Consumption: does it reach the capability only through
the authority of record, adding no semantics of its own? If yes, it
is a legitimate specialization or adapter. Bypass: does any path in
it let a caller reach the underlying capability without the
authority (its own client, its own serializer, its own id minting)?
If yes, the declared sovereignty is false at that path, and the path
closes or the candidate does not land. The standing example: a
system component building its own Qdrant client was the defect in
the B-06 case; the fix was consumption through the access authority.
The graph MCP server below is the same rule in its positive form.

### The write path

A producer writes through one door: an authenticated emit to the
gateway, presenting an exterior agent credential. Credentials are
rows in the `exterior_agent_credentials` table in `ping_runtime`;
each producer is bound to exactly one namespace by the namespace
binding map, and the binding that governs is the map the serving
runtime itself carries (the deployment verifier reads the map back
out of the serving container and checks its ALLOW and DENY matrix;
the map stands at 18 bindings). Admission then runs its four checks
in their ruled order (shape, binding, type, governance) and fails
closed. A successful admission returns 201 and the event is in the
journal. There is no second write path: a component that writes the
journal, the store, or a certificate by any other route is a
sovereignty breach by construction.

Admitted events are canonicalized and hashed through the one
canonicalization and hash authority, so the journal row carries the
canonical hash that every later proof (projection, certificate,
parity read) checks against.

### The read and projection path

Projection is a chain of single owners, and the chain is verified
hop by hop, including the hop that creates the work item:

1. The journal event reaches the EventToMissionBridge, whose
   EVENT_MISSION_MAP decides which event types become missions.
2. MissionRuntime.create makes the mission. It is the one mission
   authority, and creation is idempotent on (tenant, type,
   event_id), so a replayed or backfilled event produces exactly
   one mission.
3. The MissionScheduler dispatches the mission to a worker through
   its MISSION_WORKER_MAP, dispatching on the original event type
   with the canonical hash and correlation threaded through.
4. The ProjectionWorker calls the embedding service, which embeds
   the event's text in the corpus's own 768-dimension space and
   writes the point through the one QdrantAccessAuthority into the
   `knowledge` collection on brain-qdrant, the store of record.

A point's payload is a fixed field set by construction: kind,
namespace, canonical_hash, source_event_id, event_type, text,
embedding, model, projected_at, and (since the tenant stamp window)
tenant_id where the stamping table resolves one. Nothing else from
the business payload is carried onto the point except the extracted
text. The same embedding service also projects the natural journal
flow through a subscription path (19 indexable event types at the
funnel cure read).

Supersession follows the residence ruling: supersession truth lives
on the journal events, and only there. A successor event carries
`supersedes` and its reason; the predecessor's disposition, its
valid_to, and its superseded_by are derived at read time, never
stored on the predecessor and never written onto its point. Points
stay retrieval-shaped. A reader who needs currency resolves it
through source_event_id against the journal, never from the store
alone.

Search reads through the gateway's POST /knowledge/search, which
requires a namespace and fails closed without one. Results carry
their evidence with them: source_event_ids, verified flags, and
canonical_hash.

The graph MCP server is the consumer surface built on this read
path. It is a dependency-free Node MCP server holding exactly one
tool, graph_find, and no write tool exists. It constructs no Qdrant
client and holds no Qdrant credential: every call flows wrapper, to
the gateway's POST /knowledge/search, to the embedding service, to
QdrantAccessAuthority, to brain-qdrant. It is published only on the
host's tailnet interface, behind a bearer token held in host-side
custody. A consumer surface, never a bypass: that is the B-06 test
passing in its positive form.

### Evidence, certificates, and witnesses

Certified objects are minted by one authority (RepositoryStore.append).
The ConstitutionalVerificationAuthority verifies and mints nothing:
a verification path that also mints would dissolve the check. A
witness binds to the identity pair of record. The two witness
concepts of record (the journal-side witness event family and the
repository witness binding) are distinct surfaces, cited by surface,
and neither is redundant with the other.

### Replay, determinism, and deployment attestation

Replay is the institutional memory check: canonical state must be
reproducible from the journal through the ruled authorities, and a
replay that disagrees with the constitutional one has forked the
primitive, not improved it. Derived stores inherit this: the
projection is rebuildable from the journal, and parity between the
journal and the store is a defined, runnable read (the parity read
Knowledge Graph runs against landed batches, booked in its coverage
ledger).

Deployments follow the same evidence discipline. Serving changes
land only through a window: a build from a named tree, an image
tagged with the canonical revision it was built from, per-file hash
verification inside the built image, an isolated boot, verification
against the isolated container, a swap that keeps the previous
container stopped as the rollback anchor, verification against the
serving container, and a stability window on the new boot. The
current runner form is window-runner-v3: packet-driven, hermetic by
construction, with typed stage outcomes; it is proven in dry-run and
failure injection, and its first full-stage passenger is the next
window.

One open item is stated plainly because the machinery exists to
find it: a standing convergence check now compares the canonical
tree against the serving image across the whole runtime surface
(gateway/, ping-runtime/, and the generation manifest). Its first
run, on 2026-12-03, read DIVERGED outside the deployed delta set:
1,179 files matching, 30 source-diverged, 23 present only in
serving, 13 present only in canonical. The deployed delta set
itself (the tenant stamp files) is byte-identical on both sides.
Which lineage is right, file by file, is a determination the check
exists to force; until it lands, the two lineages are described as
they are, not averaged.

### Tenant isolation, as proven

Tenant isolation is not a design claim in this system; it is a set
of reads that were run against the serving stack on 2026-12-03.

- The binding battery, run against the serving container's own
  modules in two separate windows, passes 8 of 8: the PingFyd
  social producer is allowed into its own tenant namespace
  (tenant::pingfyd) with and without a tenant claim, denied into
  core::knowledge and tenant::hpp; the Knowledge Graph and desk
  producers are denied into tenant::pingfyd; malformed shapes and
  unregistered types are refused at their admission stages.
- The tenant-scoped read control: a search scoped to
  tenant::pingfyd returned an empty, correctly scoped result set
  against live controls in every other namespace, verified from
  both the gateway side and the graph side (a full scroll of the
  populated store).
- The tenant_id stamp: since the item 1 window, the embedding
  service stamps every projected point with the tenant its
  namespace resolves to, through one resolver fed by one stamping
  table (tenant::hpp to hpp, tenant::pingfyd to pingfyd, and the
  three platform namespaces to platform). A namespace with no table
  row writes without tenant_id and increments a named counter; it
  never guesses. The window's backfill stamped 1,266 existing
  points (platform 1,219, hpp 47), and tenant-filtered counts then
  reconciled exactly with scroll counts per namespace, with no
  cross-contamination in either direction. The 184 quarantined
  points whose provenance cannot be re-established stand outside
  every tenant-filtered read under their named disposition, and the
  13 fixture points are unresolvable by design.
- The closing parity read, run independently by Knowledge Graph
  over a full scroll of the store at 1,463 points, confirmed the
  same figures (platform on 1,219, hpp on 47, absent exactly where
  the dispositions require, wrong literals zero) and closed the
  stamping gap in its coverage ledger, entry 15.

### Sources

Every claim above traces to one of these records, held in the
project's records home. Hash prefixes are the records' sha256
prefixes, computed from the files.

- PRIMITIVES-OF-RECORD-20261126.md (8cb059de): the nine primitives,
  the eleven authorities, the boundary test, and what is not a
  primitive.
- COMBINED-STACK-WINDOW-DEPLOYMENT-20261203.md (dededb4c): the
  18-binding map serving, the tenant battery at 8 of 8, the
  tenant-scoped isolation read, the credential act's form.
- TENANT-STAMP-WINDOW-DEPLOYMENT-20261203.md (71d8af4e): the stamp
  mechanism, the backfill census and apply figures, the
  tenant-filtered reconciliation, the battery at 8 of 8 against the
  serving modules.
- INGEST-GRAPH-COVERAGE-LEDGER-20261202.md (66fbfd22), entries 6,
  7, 8, 14, and 15 (Knowledge Graph): the funnel's subscription
  read, the first landed projections, the tenant isolation scroll,
  and the stamp acceptance parity read.
- FUNNEL-CURE-STAGE3-BRIDGE-CURE-20261203.md (08505b61): the
  event, bridge, mission, scheduler, worker chain, hop by hop, and
  MissionRuntime idempotency.
- SUPERSESSION-RESIDENCE-RULING-20261203.md (52f9885e): the point
  payload's fixed field set and the residence ruling for
  supersession truth.
- FUNNEL-CURE-STAGE2-DEPLOYMENT-20261203.md: the admission door,
  the binding form, brain-qdrant as the store of record, and the
  201 acceptance of the first packet.
- GRAPH-MCP-LANDING-20261203.md (0e02d2c8): the graph_find surface,
  the authority chain it consumes, the 768-dimension embedding
  space, and the fail-closed namespace rule.
- VERIFY-SKILL-LANDING.md (8808418d): the deployment verifier's six
  features, including the binding matrix read back from the serving
  runtime.
- WINDOW-RUNNER-V3-BUILD-20261203.md (f246634c): the current window
  runner form and its proof state.
- CONVERGENCE-VERIFICATION-BUILD-20261203.md (075feddd) and
  CONVERGENCE-CHECK-RUN-20261203-01.md: the convergence check and
  its first run's DIVERGED census.
- TENANT-SYSTEMATIZATION-KG-20261203.md (a6144139, Knowledge Graph):
  the stamping table of record and the quarantined points'
  disposition.
