/**
 * REPLAY TYPES
 *
 * Pure TypeScript types for deterministic replay kernel.
 * No infrastructure dependencies.
 * No environment variable access.
 * No process/global mutation.
 *
 * PHASE 8: CONSTITUTIONAL IDENTITY SEPARATION
 * Branded types enforce identity domain correctness at compile time.
 */
// Deterministic execution limits for bounded execution guarantees
export const MAX_EVENT_STREAM_SIZE = 1000000;
export const MAX_LINEAGE_EDGES = 10000000;
export const MAX_REPLAY_DEPTH = 1000;
// Type guards for branded types
export function isEventId(id: string) {
    return id.startsWith('evt-');
}
export function isArtifactId(id: string) {
    return id.startsWith('artifact-');
}
export function isWitnessLeafId(id: string) {
    return id !== '';
}
// Safe constructors for branded types
export function toEventId(id: string) {
    if (!isEventId(id)) {
        throw new Error(`Invalid event ID: ${id}. Event IDs must start with 'evt-'`);
    }
    return id;
}
export function toArtifactId(id: string) {
    if (!isArtifactId(id)) {
        throw new Error(`Invalid artifact ID: ${id}. Artifact IDs must start with 'artifact-'`);
    }
    return id;
}
export function toWitnessLeafId(id: string) {
    if (!isWitnessLeafId(id)) {
        throw new Error(`Invalid witness leaf ID: ${id}. Witness leaf IDs must not be empty`);
    }
    return id;
}
