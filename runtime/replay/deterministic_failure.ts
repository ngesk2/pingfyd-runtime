/**
 * DETERMINISTIC FAILURE
 *
 * Pure TypeScript implementation of deterministic failure envelopes.
 *
 * Requirements:
 * - deterministic failure surfaces
 * - no runtime-dependent error messages
 * - constitutional failure codes
 * - structured failure context
 * - no infrastructure dependencies
 */
export enum FailureCode {
    // Parent existence failures
    PARENT_NOT_FOUND = "PARENT_NOT_FOUND",
    PARENT_EVENT_NOT_FOUND = "PARENT_EVENT_NOT_FOUND",
    // Duplicate detection failures
    DUPLICATE_EVENT_ID = "DUPLICATE_EVENT_ID",
    DUPLICATE_ARTIFACT_ID = "DUPLICATE_ARTIFACT_ID",
    // Lineage structure failures
    INVALID_LINEAGE_STRUCTURE = "INVALID_LINEAGE_STRUCTURE",
    INVALID_LINEAGE_PARENT_TYPE = "INVALID_LINEAGE_PARENT_TYPE",
    LINEAGE_NAMESPACE_VIOLATION = "LINEAGE_NAMESPACE_VIOLATION",
    // Payload structure failures
    INVALID_PAYLOAD_STRUCTURE = "INVALID_PAYLOAD_STRUCTURE",
    // Event type failures
    UNKNOWN_EVENT_TYPE = "UNKNOWN_EVENT_TYPE",
    // Merkle tree failures
    DUPLICATE_LEAF_ID = "DUPLICATE_LEAF_ID",
    EXECUTION_LIMIT_EXCEEDED = "EXECUTION_LIMIT_EXCEEDED",
    // Canonicalization failures
    CANONICALIZATION_ERROR = "CANONICALIZATION_ERROR",
    // Invariant failures
    INVARIANT_VIOLATION = "INVARIANT_VIOLATION",
    CYCLE_DETECTED = "CYCLE_DETECTED",
    FORBIDDEN_EDGE_DETECTED = "FORBIDDEN_EDGE_DETECTED",
    // General failures
    INTERNAL_ERROR = "INTERNAL_ERROR",
}
export enum ReplayPhase {
    STATE_TRANSITION = "STATE_TRANSITION",
    LINEAGE_VALIDATION = "LINEAGE_VALIDATION",
    CANONICALIZATION = "CANONICALIZATION",
    WITNESS_GENERATION = "WITNESS_GENERATION",
    INVARIANT_CHECK = "INVARIANT_CHECK",
    MERKLE_CONSTRUCTION = "MERKLE_CONSTRUCTION",
}
export class DeterministicFailureFactory {
    /**
     * Create deterministic failure envelope
     */
    static create(code: string, replayPhase: string, context: unknown) {
        return {
            code,
            replay_phase: replayPhase,
            context,
            timestamp: new Date().toISOString()
        };
    }
    /**
     * Parent not found failure
     */
    static parentNotFound(parentId: string) {
        return this.create(FailureCode.PARENT_NOT_FOUND, ReplayPhase.STATE_TRANSITION, { parent_id: parentId });
    }
    /**
     * Parent event not found failure
     */
    static parentEventNotFound(parentEventId: string) {
        return this.create(FailureCode.PARENT_EVENT_NOT_FOUND, ReplayPhase.STATE_TRANSITION, { parent_event_id: parentEventId });
    }
    /**
     * Duplicate event ID failure
     */
    static duplicateEventId(eventId: string) {
        return this.create(FailureCode.DUPLICATE_EVENT_ID, ReplayPhase.STATE_TRANSITION, { event_id: eventId });
    }
    /**
     * Duplicate artifact ID failure
     */
    static duplicateArtifactId(artifactId: string) {
        return this.create(FailureCode.DUPLICATE_ARTIFACT_ID, ReplayPhase.STATE_TRANSITION, { artifact_id: artifactId });
    }
    /**
     * Invalid lineage structure failure
     */
    static invalidLineageStructure() {
        return this.create(FailureCode.INVALID_LINEAGE_STRUCTURE, ReplayPhase.LINEAGE_VALIDATION, {});
    }
    /**
     * Invalid lineage parent type failure
     */
    static invalidLineageParentType() {
        return this.create(FailureCode.INVALID_LINEAGE_PARENT_TYPE, ReplayPhase.LINEAGE_VALIDATION, {});
    }
    /**
     * Lineage namespace violation failure
     */
    static lineageNamespaceViolation(parentId: string) {
        return this.create(FailureCode.LINEAGE_NAMESPACE_VIOLATION, ReplayPhase.LINEAGE_VALIDATION, { parent_id: parentId });
    }
    /**
     * Invalid payload structure failure
     */
    static invalidPayloadStructure() {
        return this.create(FailureCode.INVALID_PAYLOAD_STRUCTURE, ReplayPhase.STATE_TRANSITION, {});
    }
    /**
     * Unknown event type failure
     */
    static unknownEventType(eventType: string) {
        return this.create(FailureCode.UNKNOWN_EVENT_TYPE, ReplayPhase.STATE_TRANSITION, { event_type: eventType });
    }
    /**
     * Duplicate leaf ID failure
     */
    static duplicateLeafId(leafId: string) {
        return this.create(FailureCode.DUPLICATE_LEAF_ID, ReplayPhase.MERKLE_CONSTRUCTION, { leaf_id: leafId });
    }
    /**
     * Execution limit exceeded failure
     */
    static executionLimitExceeded(limitName: string, limitValue: number, actualValue: number) {
        return this.create(FailureCode.EXECUTION_LIMIT_EXCEEDED, ReplayPhase.MERKLE_CONSTRUCTION, { limit_name: limitName, limit_value: limitValue, actual_value: actualValue });
    }
    /**
     * Cycle detected failure
     */
    static cycleDetected(cyclePath: string[]) {
        return this.create(FailureCode.CYCLE_DETECTED, ReplayPhase.INVARIANT_CHECK, { cycle_path: cyclePath.join(' -> ') });
    }
    /**
     * Forbidden edge detected failure
     */
    static forbiddenEdgeDetected(fromId: string, toId: string) {
        return this.create(FailureCode.FORBIDDEN_EDGE_DETECTED, ReplayPhase.INVARIANT_CHECK, { from_id: fromId, to_id: toId });
    }
    /**
     * Convert deterministic failure to error for runtime use
     * This is the only place where Error should be created
     */
    static toError(failure: { code: string, replay_phase: string }) {
        const message = `${failure.code} in ${failure.replay_phase}`;
        const error: Error & { deterministicFailure?: unknown } = new Error(message);
        error.deterministicFailure = failure;
        return error;
    }
    /**
     * Extract deterministic failure from error if present
     */
    static fromError(error: Error & { deterministicFailure?: unknown }) {
        return error.deterministicFailure || null;
    }
}
