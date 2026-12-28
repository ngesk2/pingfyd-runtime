import type { PoolClient } from "pg"
import type { Edge } from "../validation/dag_validator"

export async function storeLineage(parentIds: string[], childId: string, client: PoolClient) {
  for (const parent of parentIds) {
    await client.query(
      "INSERT INTO lineage_edges(parent_id, child_id, edge_type) VALUES ($1,$2,'derivation')",
      [parent, childId],
    )
  }
}

export async function readEdges(client: PoolClient) {
  await client.query("LOCK TABLE lineage_edges IN SHARE ROW EXCLUSIVE MODE")
  return (await client.query<Edge>("SELECT parent_id, child_id FROM lineage_edges")).rows
}
