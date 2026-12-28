import type { PoolClient } from "pg"
import { decodeCommit, stream } from "../events/commit_bridge"

// Called under the service lineage lock. A replay commit creates an immutable
// artifact. Repeating a root can acknowledge the existing complete commit.
export async function storeArtifact(id: string, parents: string[], client: PoolClient) {
  const values = [id, id.toUpperCase(), JSON.stringify(parents)]
  const inserted = await client.query(
    "INSERT INTO replay_artifacts(artifact_id, artifact_hash, artifact_lineage) VALUES ($1,$2,$3) ON CONFLICT (artifact_id) DO NOTHING",
    values,
  )
  if (inserted.rowCount === 1) return true
  if (parents.length) throw new Error("Artifact conflict")
  const existing = await client.query(
    `SELECT event_id, event_sequence, replay_stream_id, canonical_event_bytes FROM replay_artifacts JOIN replay_events
     ON event_id = 'evt-' || artifact_id AND replay_stream_id=$4
     WHERE artifact_id=$1 AND artifact_hash=$2 AND artifact_lineage=$3`,
    [...values, stream],
  )
  if (existing.rowCount !== 1) throw new Error("Artifact conflict")
  if (decodeCommit(existing.rows[0]).getLineage().parent_event_ids.length)
    throw new Error("Artifact conflict")
  return false
}
