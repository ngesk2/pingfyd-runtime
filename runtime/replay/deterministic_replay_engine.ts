/**
 * DETERMINISTIC REPLAY ENGINE
 *
 * Pure TypeScript implementation of deterministic replay engine.
 *
 * Requirements:
 * - deterministic replay execution
 * - pure functional execution
 * - no side effects
 * - no infrastructure dependencies
 */
import * as replay_state_machine from "./replay_state_machine";
import * as canonical_hash_authority from "./canonical_hash_authority";
import * as invariant_runner from "./invariant_runner";
import * as replay_invariants from "./replay_invariants";
import * as witness_authority from "./witness_authority";
export class DeterministicReplayEngine {
    hashAuthority;
    invariantRunner;
    witnessAuthority;
    witnessVersion;
    constructor(witnessVersion = 'v1') {
        this.hashAuthority = new canonical_hash_authority.CanonicalHashAuthority();
        this.invariantRunner = new invariant_runner.InvariantRunner();
        this.witnessAuthority = new witness_authority.WitnessAuthority(witnessVersion);
        this.witnessVersion = witnessVersion;
        // Register standard invariants
        const standardInvariants = replay_invariants.ReplayInvariants.getStandardInvariants();
        for (const invariant of standardInvariants) {
            this.invariantRunner.registerInvariant(invariant);
        }
    }
    /**
     * Replay event stream deterministically
     */
    replay(eventStream: import("./replay_event_stream").ReplayEventStream) {
        // Create fresh state machine for each replay (pure functional approach)
        const stateMachine = new replay_state_machine.ReplayStateMachine();
        // Process events in order
        const events = eventStream.getEvents();
        for (const event of events) {
            stateMachine.applyEvent(event);
        }
        // Get final state
        const state = stateMachine.getState();
        // Canonicalize entire event stream
        const canonicalBytes = this.hashAuthority.canonicalize(eventStream.toJSON());
        // Compute fingerprint
        const fingerprint = this.hashAuthority.computeFingerprint(canonicalBytes);
        // Run invariants
        const violations = this.invariantRunner.runInvariants(state);
        // Compute witness root through WitnessAuthority (sole witness authority)
        const witnessRoot = this.witnessAuthority.generateWitness(eventStream, this.invariantRunner, state);
        // Build lineage graph
        const lineageGraph = this.witnessAuthority.buildLineageGraph(state);
        return {
            canonical_bytes: canonicalBytes,
            fingerprint,
            lineage_graph: lineageGraph,
            state,
            witness_root: witnessRoot,
            violations,
            state_version: state.state_version,
            artifact_count: state.artifacts.size
        };
    }
}
