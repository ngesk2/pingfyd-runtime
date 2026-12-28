import type { ClientBase } from "pg"
import { ReplayEventStream } from "../../../../runtime/replay/replay_event_stream"
import { CanonicalEventEnvelope } from "../../../../runtime/replay/canonical_event_envelope"
import { computeCanonicalHash } from "../engines/identity_engine"
import { canonicalize } from "../engines/canonical_engine"
import type { Artifact } from "../models/artifact"

export const stream = "kernel-commits-v1"

interface CommitRow {
  event_type: string
  artifact_id: string | null
  payload: { artifactId: string }
  created_at: Date
}

// The legacy column can be null. Bind both representations to the content
// digest before assigning an envelope identity. Never use the row serial as an artifact ID.
export function commitEnvelope(row: CommitRow, artifact: Artifact, parents: string[]) {
  if (
    !artifact ||
    typeof artifact.artifact_type !== "string" ||
    !Object.hasOwn(artifact, "content") ||
    Object.keys(artifact).length !== 2
  )
    throw new Error("Invalid commit artifact")
  const id = computeCanonicalHash(artifact)
  if (
    row.event_type !== "artifact_commit" ||
    row.payload.artifactId !== id ||
    (row.artifact_id !== null && row.artifact_id !== id)
  )
    throw new Error("Commit identity mismatch")
  if (
    new Set(parents).size !== parents.length ||
    parents.some((parent) => !/^[a-f0-9]{64}$/.test(parent) || parent === id)
  ) {
    throw new Error("Invalid commit lineage")
  }
  // Preserve the service's identity bytes through replay's NFC normalization.
  const artifactBytes = Buffer.from(JSON.stringify(canonicalize(artifact))).toString("base64")
  return new CanonicalEventEnvelope({
    event_id: "evt-" + id,
    event_type: row.event_type,
    actor_id: "commit-service",
    timestamp: row.created_at.toISOString(),
    payload: { artifact_id: id, artifact_hash: id.toUpperCase(), artifact_bytes: artifactBytes },
    lineage: { parent_event_ids: parents },
    schema_version: "1.0",
    replay_version: "1.0",
    policy_version: "1.0",
  })
}

interface StoredCommit {
  replay_stream_id: string
  event_sequence: number
  event_id: string
  canonical_event_bytes: string
}

export function decodeCommit(row: StoredCommit) {
  if (
    row.replay_stream_id !== stream ||
    !Number.isSafeInteger(row.event_sequence) ||
    row.event_sequence < 1
  ) {
    throw new Error("Invalid commit position")
  }
  const data = JSON.parse(Buffer.from(row.canonical_event_bytes, "base64").toString("utf8"))
  const artifact = JSON.parse(Buffer.from(data.payload.artifact_bytes, "base64").toString("utf8"))
  const parents: string[] = data.lineage.parent_event_ids
  const envelope = commitEnvelope(
    {
      event_type: data.event_type,
      artifact_id: data.payload.artifact_id,
      payload: { artifactId: data.payload.artifact_id },
      created_at: new Date(data.timestamp),
    },
    artifact,
    parents,
  )
  if (row.event_id !== envelope.getEventId() || envelope.toBytes() !== row.canonical_event_bytes)
    throw new Error("Invalid commit bytes")
  return envelope
}

// Pass the complete stream ordered by event_sequence, starting at one.
export function decodeCommits(rows: StoredCommit[]) {
  const seen = new Set<string>()
  return rows.map((row, index) => {
    const envelope = decodeCommit(row)
    const id = envelope.getPayload().artifact_id
    const parents: string[] = envelope.getLineage().parent_event_ids
    if (
      row.event_sequence !== index + 1 ||
      seen.has(id) ||
      parents.some((parent) => !seen.has(parent))
    ) {
      throw new Error("Invalid commit stream")
    }
    seen.add(id)
    return envelope
  })
}

// Read one statement snapshot. Sequence gaps and ties fail in decodeCommits.
export async function readCommitStream(client: ClientBase) {
  const { rows } = await client.query<StoredCommit>(
    `SELECT event_id, event_sequence, replay_stream_id, canonical_event_bytes
     FROM replay_events WHERE replay_stream_id = $1 ORDER BY event_sequence`,
    [stream],
  )
  return new ReplayEventStream(decodeCommits(rows))
}
