export class CycleError extends Error {}

export function validateLineage(parentIds: string[], childId: string) {
  if (parentIds.includes(childId)) {
    throw new CycleError("Lineage cycle detected")
  }

  const unique = new Set(parentIds)

  if (unique.size !== parentIds.length) {
    throw new Error("Duplicate parent lineage detected")
  }

  return true
}

export interface Edge {
  parent_id: string
  child_id: string
}

export function validateGraph(edges: Edge[], parentIds: string[], childId: string) {
  validateLineage(parentIds, childId)
  const children = new Map<string, Set<string>>()
  const indegree = new Map<string, number>([[childId, 0]])

  function add(parent: string, child: string) {
    if (!indegree.has(parent)) indegree.set(parent, 0)
    const next = children.get(parent) ?? new Set<string>()
    if (next.has(child)) return
    next.add(child)
    children.set(parent, next)
    indegree.set(child, (indegree.get(child) ?? 0) + 1)
  }

  for (const edge of edges) add(edge.parent_id, edge.child_id)
  for (const parent of parentIds) add(parent, childId)

  const ready: string[] = []
  for (const [id, count] of indegree) if (count === 0) ready.push(id)
  for (const id of ready) {
    for (const child of children.get(id) ?? []) {
      const count = indegree.get(child)! - 1
      indegree.set(child, count)
      if (count === 0) ready.push(child)
    }
  }
  if (ready.length !== indegree.size) throw new CycleError("Lineage cycle detected")
  return true
}
