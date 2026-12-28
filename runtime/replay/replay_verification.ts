/**
 * REPLAY VERIFICATION
 *
 * Pure TypeScript implementation of replay verification.
 * Ported from constitutional-integration-lab/extracted/js_txt/deterministic_replay_harness.js
 *
 * Requirements:
 * - deterministic replay execution
 * - witness comparison
 * - canonical replay assertions
 * - reproducibility verification
 * - state serialization equality
 * - violations equality
 * - lineage equality
 */
import * as deterministic_replay_engine from "./deterministic_replay_engine";
import * as state_serializer from "./state_serializer";
import * as canonical_json from "./canonical_json";
export class ReplayVerification {
    engine;
    stateSerializer;
    constructor() {
        this.engine = new deterministic_replay_engine.DeterministicReplayEngine();
        this.stateSerializer = new state_serializer.StateSerializer();
    }
    /**
     * Verify replay determinism
     * Constitutional rule: comprehensive comparison including state, violations, and lineage
     */
    verifyDeterminism(eventStream: import("./replay_event_stream").ReplayEventStream, expectedResult: any) {
        const actualResult = this.engine.replay(eventStream);
        return (this.compareWitnessRoots(actualResult.witness_root, expectedResult.witness_root) &&
            this.compareFingerprints(actualResult.fingerprint, expectedResult.fingerprint) &&
            this.compareCanonicalBytes(actualResult.canonical_bytes, expectedResult.canonical_bytes) &&
            this.compareStateSerialization(actualResult.state, expectedResult.state) &&
            this.compareViolations(actualResult.violations, expectedResult.violations) &&
            this.compareLineage(actualResult.lineage_graph, expectedResult.lineage_graph) &&
            this.compareStateVersion(actualResult.state_version, expectedResult.state_version) &&
            this.compareArtifactCount(actualResult.artifact_count, expectedResult.artifact_count));
    }
    /**
     * Verify witness root
     */
    verifyWitnessRoot(eventStream: import("./replay_event_stream").ReplayEventStream, expectedWitnessRoot: any) {
        const actualResult = this.engine.replay(eventStream);
        return this.compareWitnessRoots(actualResult.witness_root, expectedWitnessRoot);
    }
    /**
     * Verify fingerprint
     */
    verifyFingerprint(eventStream: import("./replay_event_stream").ReplayEventStream, expectedFingerprint: any) {
        const actualResult = this.engine.replay(eventStream);
        return this.compareFingerprints(actualResult.fingerprint, expectedFingerprint);
    }
    /**
     * Verify canonical bytes
     */
    verifyCanonicalBytes(eventStream: import("./replay_event_stream").ReplayEventStream, expectedCanonicalBytes: any) {
        const actualResult = this.engine.replay(eventStream);
        return this.compareCanonicalBytes(actualResult.canonical_bytes, expectedCanonicalBytes);
    }
    /**
     * Verify replay reproducibility
     */
    verifyReproducibility(eventStream: import("./replay_event_stream").ReplayEventStream, iterations = 10) {
        const results = [];
        for (let i = 0; i < iterations; i++) {
            const result = this.engine.replay(eventStream);
            results.push(result);
        }
        // All results should be identical
        const firstResult = results[0];
        for (let i = 1; i < results.length; i++) {
            if (!this.compareReplayResults(firstResult, results[i])) {
                return false;
            }
        }
        return true;
    }
    /**
     * Compare replay results
     * Constitutional rule: comprehensive comparison including state, violations, and lineage
     */
    compareReplayResults(actual: any, expected: any) {
        return (this.compareWitnessRoots(actual.witness_root, expected.witness_root) &&
            this.compareFingerprints(actual.fingerprint, expected.fingerprint) &&
            this.compareCanonicalBytes(actual.canonical_bytes, expected.canonical_bytes) &&
            this.compareStateSerialization(actual.state, expected.state) &&
            this.compareViolations(actual.violations, expected.violations) &&
            this.compareLineage(actual.lineage_graph, expected.lineage_graph) &&
            this.compareStateVersion(actual.state_version, expected.state_version) &&
            this.compareArtifactCount(actual.artifact_count, expected.artifact_count));
    }
    /**
     * Compare witness roots
     */
    compareWitnessRoots(actual: any, expected: any) {
        return actual.witness_root === expected.witness_root &&
            actual.witness_algorithm === expected.witness_algorithm &&
            actual.witness_version === expected.witness_version &&
            actual.leaf_count === expected.leaf_count &&
            actual.tree_height === expected.tree_height;
    }
    /**
     * Compare fingerprints
     */
    compareFingerprints(actual: any, expected: any) {
        return actual.hash === expected.hash &&
            actual.hash_algorithm === expected.hash_algorithm &&
            actual.hash_version === expected.hash_version;
    }
    /**
     * Compare canonical bytes
     */
    compareCanonicalBytes(actual: any, expected: any) {
        return actual.bytes === expected.bytes &&
            actual.canonicalization_version === expected.canonicalization_version;
    }
    /**
     * Compare state serialization
     * Constitutional rule: compare canonicalized state bytes
     */
    compareStateSerialization(actual: any, expected: any) {
        const actualBytes = this.stateSerializer.serializeState(actual);
        const expectedBytes = this.stateSerializer.serializeState(expected);
        return actualBytes.equals(expectedBytes);
    }
    /**
     * Compare violations
     * Constitutional rule: compare canonicalized violations
     */
    compareViolations(actual: any, expected: any) {
        const actualBytes = this.stateSerializer.serializeViolations(actual);
        const expectedBytes = this.stateSerializer.serializeViolations(expected);
        return actualBytes.equals(expectedBytes);
    }
    /**
     * Compare lineage
     * Constitutional rule: compare canonicalized lineage
     */
    compareLineage(actual: any, expected: any) {
        const actualBytes = canonical_json.CanonicalJson.toBuffer(actual);
        const expectedBytes = canonical_json.CanonicalJson.toBuffer(expected);
        return actualBytes.equals(expectedBytes);
    }
    /**
     * Compare state version
     * Constitutional rule: compare state version strings
     */
    compareStateVersion(actual: any, expected: any) {
        return actual === expected;
    }
    /**
     * Compare artifact count
     * Constitutional rule: compare artifact counts
     */
    compareArtifactCount(actual: any, expected: any) {
        return actual === expected;
    }
}
