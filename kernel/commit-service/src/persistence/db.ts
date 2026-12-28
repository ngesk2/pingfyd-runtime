import { Pool, type PoolClient } from "pg"

let pool: Pool | undefined

export async function withTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString?.trim()) throw new Error("Missing database binding")
  pool ??= new Pool({ connectionString })
  const client = await pool.connect()
  let begun = false
  let discard = false
  try {
    await client.query("BEGIN ISOLATION LEVEL READ COMMITTED")
    begun = true
    const result = await work(client)
    const ack = await client.query("COMMIT")
    if (ack.command !== "COMMIT") throw new Error("Commit not confirmed")
    return result
  } catch (error) {
    discard = true
    if (begun) {
      try {
        await client.query("ROLLBACK")
      } catch {
        /* discard the failed connection */
      }
    }
    throw error
  } finally {
    client.release(discard)
  }
}
