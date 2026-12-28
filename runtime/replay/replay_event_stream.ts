/**
 * REPLAY EVENT STREAM
 *
 * Pure TypeScript implementation of replay event stream.
 *
 * Requirements:
 * - deterministic event streaming
 * - immutable event stream
 * - no side effects
 * - pure functional execution
 */
import * as canonical_event_envelope from "./canonical_event_envelope";
export class ReplayEventStream {
    events;
    streamVersion;
    constructor(events: import("./canonical_event_envelope").CanonicalEventEnvelope[], streamVersion = '1.0') {
        this.events = [...events]; // Immutable copy
        this.streamVersion = streamVersion;
    }
    /**
     * Get all events in stream
     */
    getEvents() {
        return [...this.events]; // Immutable copy
    }
    /**
     * Get event by ID
     */
    getEventById(eventId: string) {
        return this.events.find(e => e.getEventId() === eventId) || null;
    }
    /**
     * Get events by type
     */
    getEventsByType(eventType: string) {
        return this.events.filter(e => e.getEventType() === eventType);
    }
    /**
     * Get events by actor
     */
    getEventsByActor(actorId: string) {
        return this.events.filter(e => e.getActorId() === actorId);
    }
    /**
     * Get events in lineage chain
     */
    getLineageChain(eventId: string) {
        const chain: canonical_event_envelope.CanonicalEventEnvelope[] = [];
        const visited = new Set();
        const traverse = (currentId: string) => {
            if (visited.has(currentId))
                return;
            visited.add(currentId);
            const event = this.getEventById(currentId);
            if (event) {
                chain.push(event);
                const lineage = event.getLineage();
                for (const parentId of lineage.parent_event_ids) {
                    traverse(parentId);
                }
            }
        };
        traverse(eventId);
        return chain.reverse(); // Return in chronological order
    }
    /**
     * Get stream version
     */
    getStreamVersion() {
        return this.streamVersion;
    }
    /**
     * Get stream size
     */
    getStreamSize() {
        return this.events.length;
    }
    /**
     * Append event to stream (returns new stream)
     */
    appendEvent(event: import("./canonical_event_envelope").CanonicalEventEnvelope) {
        return new ReplayEventStream([...this.events, event], this.streamVersion);
    }
    /**
     * Create stream from JSON
     */
    static fromJSON(json: unknown) {
        if (!Array.isArray(json)) {
            throw new Error('Invalid event stream JSON');
        }
        const events = json.map((item) => {
            if (!item || typeof item !== 'object') {
                throw new Error('Invalid event in stream');
            }
            return new canonical_event_envelope.CanonicalEventEnvelope(item);
        });
        return new ReplayEventStream(events);
    }
    /**
     * Convert stream to JSON
     */
    toJSON() {
        return this.events.map(e => e.toJSON());
    }
}
