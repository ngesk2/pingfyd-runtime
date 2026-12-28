import type { PoolClient } from "pg"
import type { Artifact } from "../models/artifact"
import { commitEnvelope, stream } from "./commit_bridge"

export async function logEvent(
  id: string,
  artifact: Artifact,
  parents: string[],
  client: PoolClient,
) {
  // The controller holds the graph lock until COMMIT, serializing sequence assignment.
  const {
    rows: [position],
  } = await client.query(
    `SELECT CURRENT_TIMESTAMP AS created_at, COALESCE(MAX(event_sequence),0)+1 AS seq,
       COUNT(*) FILTER (WHERE event_id = ANY($2::varchar[]))::int AS found
     FROM replay_events WHERE replay_stream_id=$1`,
    [stream, parents.map((parent) => "evt-" + parent)],
  )
  if (position.found !== parents.length) throw new Error("Missing parent commit")
  const event = commitEnvelope(
    {
      event_type: "artifact_commit",
      artifact_id: id,
      payload: { artifactId: id },
      created_at: position.created_at,
    },
    artifact,
    parents,
  )
  await client.query(
    "INSERT INTO replay_events(event_id, canonical_event_bytes, event_sequence, replay_stream_id) VALUES ($1,$2,$3,$4)",
    [event.getEventId(), event.toBytes(), position.seq, stream],
  )
}
