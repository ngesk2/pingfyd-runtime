import { Request, Response } from "express"
import { computeCanonicalHash } from "../engines/identity_engine"
import { CycleError, validateGraph, validateLineage } from "../validation/dag_validator"
import { storeArtifact } from "../persistence/artifact_store"
import { readEdges, storeLineage } from "../persistence/lineage_store"
import { logEvent } from "../events/event_log"
import { withTransaction } from "../persistence/db"

export async function commitArtifact(req: Request, res: Response) {
  try {
    const { artifact, lineage } = req.body

    if (
      !artifact ||
      typeof artifact.artifact_type !== "string" ||
      !Object.hasOwn(artifact, "content") ||
      Object.keys(artifact).length !== 2
    ) {
      throw new Error("Invalid artifact")
    }

    const artifactId = computeCanonicalHash(artifact)

    const parentIds = lineage?.parents || []

    if (!Array.isArray(parentIds) || parentIds.some((id) => typeof id !== "string")) {
      throw new Error("Invalid parents")
    }
    validateLineage(parentIds, artifactId)

    try {
      await withTransaction(async (client) => {
        validateGraph(await readEdges(client), parentIds, artifactId)
        if (!(await storeArtifact(artifactId, parentIds, client))) return
        await storeLineage(parentIds, artifactId, client)
        await logEvent(artifactId, artifact, parentIds, client)
      })
    } catch (error) {
      if (error instanceof CycleError) throw error
      throw new Error("Artifact commit failed")
    }

    res.json({
      accepted: true,
      artifact_id: artifactId,
    })
  } catch (err: any) {
    res.status(400).json({
      accepted: false,
      error: err.message,
    })
  }
}
