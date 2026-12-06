# Setup and run

This note describes the deployment form the project's record
proves: the shape of the serving stack as it runs today, where its
configuration and credentials live (by residence name only, never
by value), and how a deployment is verified. It is deliberately
narrow. The record proves the fleet deployment form below; it does
not prove that a fresh clone stands the stack up unattended, and
this note does not claim otherwise. That gap is named here rather
than papered over.

## The serving form

- One Docker container, `ping-gateway`, built from the repository
  tree with the deployment Dockerfile kept on the deploy host
  (Dockerfile.deployfix). The image is tagged
  `ping-gateway:attested-<short revision>` and carries an OCI
  revision label naming the exact canonical commit it was built
  from. The attestation is the claim: if the label and the image do
  not match the record, the deployment did not happen as recorded.
- The previous container is kept, stopped and renamed, as the
  rollback anchor (the `ping-gateway-backup-<date>-<window>` naming
  form). Anchors are never started, deleted, or acted on outside a
  window's own word.
- A second container, `graph-mcp`, serves the graph MCP surface
  from its own image (graph-mcp:1.0.0).

## Stores

- Postgres, container `brain-postgres`, database `ping_runtime`:
  the claim journal (`ping_events`), the exterior credentials table
  (`exterior_agent_credentials`), and the mission tables.
- Qdrant, container `brain-qdrant`, collection `knowledge`: the
  store of record for projections, under the desk's Form B ruling.
  The gateway's environment must name brain-qdrant. A second Qdrant
  (ping-qdrant) exists on the host and requires an API key the
  gateway does not carry; pointing the gateway at it fails the
  embedding service's initialization at boot and silently degrades
  projection, which is the failure the funnel diagnosis record
  documents. The gateway no longer points at it.

## Networks

The gateway container connects to two Docker networks:
`pig-promotion_default` and `ping-shared`. brain-qdrant is reached
over ping-shared. A recreation that omits ping-shared kills the
projection funnel at boot; the configuration of record names both
networks for exactly this reason. The graph-mcp container sits on
ping-shared and is published only on the host's tailnet interface,
port 8931. It is not published on any public interface.

## Configuration and credential residences (names only)

- Gateway environment: the env file `candidate.env`, kept on the
  deploy host at /mnt/c/Users/nolan/pcb01-deploy/candidate.env. It
  carries, among its entries, QDRANT_URL and QDRANT_HOST, both
  naming brain-qdrant. Any gateway recreation uses this file in its
  repointed form.
- Producer credentials: generated on the host, held in host-side
  custody files at /home/nolan/pcb01-deploy/<agent>.key with mode
  600 (the Knowledge Graph producer's file is kg-producer.key; the
  PingFyd social producer's is pingfyd-social.key), with the
  matching row in `exterior_agent_credentials`. A floor receives
  the file's path, never the value in a message.
- Graph MCP bearer token: host-side custody at
  /home/nolan/pcb01-deploy/graph-mcp.token, mode 600, passed to the
  container as environment at create time.
- No credential value appears in this repository, in these docs, or
  in any deployment record. Records name residences and byte counts,
  never values.

## How a deployment runs

Serving changes land only through a window, executed by the window
runner (current form: window-runner-v3, packet-driven and hermetic
by construction):

1. Stage 0: a storage gate on the host drive and baseline reads
   (serving image and revision, journal count).
2. Build from the window's named tree; the image carries the
   revision label.
3. Image-level verification: every delta file is hash-checked
   inside the built image against the packet's expected hashes.
4. Isolated boot of the new image, with boot gates read from that
   boot's own log window (bindings present, embedding service
   initialized, bridge listening, no Degraded mode).
5. Verification against the isolated container.
6. The swap: the old serving container is renamed to the rollback
   anchor and stopped; the new container takes the serving name,
   the configuration of record, and both networks.
7. Verification against the serving container, with the tenant
   enforcement battery as the closing sub-stage where the window
   carries one.
8. Window-specific stages (a credential act, a backfill) run as
   their own stages behind the swap, each with its own reads.
9. A 24-hour stability window runs from the new boot.

## The verifier

`gateway/verify/verify_gateway.js` runs against a named container
and checks six features: the container's image and revision
identity, file hashes inside the image, search behavior, the
namespace binding matrix (read back from the serving container's
own runtime, then exercised as ALLOW and DENY decisions), component
health, and journal continuity against the stage 0 baseline. A
deployment is accepted only on VERIFY RESULT: PASS against the
serving container after the swap. A skip is not a pass, and a hash
is always computed from the tree or the image, never typed from
memory.

## Sources

- COMBINED-STACK-WINDOW-DEPLOYMENT-20261203.md (dededb4c) and
  TENANT-STAMP-WINDOW-DEPLOYMENT-20261203.md (71d8af4e): the serving
  form, the attestation and anchor discipline, the window stages,
  the credential residences.
- FUNNEL-CURE-STAGE2-DEPLOYMENT-20261203.md: the configuration of
  record (the repointed candidate.env, both networks), the
  credential act's custody form, brain-qdrant as store of record.
- PROJECTION-INIT-FAILURE-DIAGNOSIS-20261203.md (5c39d70e): why the
  gateway must not point at ping-qdrant.
- GRAPH-MCP-LANDING-20261203.md (0e02d2c8): the graph-mcp
  container's form, network, publish surface, and token residence.
- VERIFY-SKILL-LANDING.md (8808418d): the verifier's six features
  and its acceptance contract.
- WINDOW-RUNNER-V3-BUILD-20261203.md (f246634c): the runner form
  and its proof state.
