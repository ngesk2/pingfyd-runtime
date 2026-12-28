const test = require('node:test')
const assert = require('node:assert/strict')
const { commitEnvelope, decodeCommits, stream } = require('../src/events/commit_bridge')
const { computeCanonicalHash: hash } = require('../src/engines/identity_engine')
const { ReplayEventStream } = require('../../../runtime/replay/replay_event_stream')
const { DeterministicReplayEngine } = require('../../../runtime/replay/deterministic_replay_engine')
const root = { artifact_type: 'proof', content: 'e\u0301' }
const child = { artifact_type: 'proof', content: null }
const legacy = (a) => ({
  artifact_id: null,
  event_type: 'artifact_commit',
  payload: { artifactId: hash(a) },
  created_at: new Date('2026-06-07T00:00:00Z'),
})
function row(a, parents, event_sequence) {
  const event = commitEnvelope(legacy(a), a, parents)
  return {
    event_sequence,
    replay_stream_id: stream,
    event_id: event.getEventId(),
    canonical_event_bytes: event.toBytes(),
  }
}
const first = row(root, [], 1),
  second = row(child, [hash(root)], 2)
test('nullable legacy ID resolves to stable content identity and ordered lineage', () => {
  const events = decodeCommits([first, second])
  const result = new DeterministicReplayEngine().replay(new ReplayEventStream(events))
  assert.deepEqual(result.violations, [])
  assert.deepEqual(result.state.artifacts.get(hash(child)), {
    artifact_id: hash(child),
    artifact_hash: hash(child).toUpperCase(),
    artifact_lineage: [hash(root)],
  })
  assert.deepEqual(JSON.parse(Buffer.from(events[0].getPayload().artifact_bytes, 'base64')), root)
  assert.equal(
    commitEnvelope({ ...legacy(root), artifact_id: hash(root) }, root, []).toBytes(),
    first.canonical_event_bytes,
  )
})
test('reject mismatched column, payload, artifact and event type', () => {
  for (const patch of [
    { artifact_id: hash(child) },
    { payload: { artifactId: hash(child) } },
    { event_type: 'artifact_update' },
  ])
    assert.throws(() => commitEnvelope({ ...legacy(root), ...patch }, root, []))
  assert.throws(() => commitEnvelope(legacy(root), child, []))
})
test('reject gaps, duplicates, missing parents, foreign streams and changed bytes', () => {
  for (const rows of [
    [second],
    [first, { ...first, event_sequence: 2 }],
    [{ ...second, event_sequence: 1 }],
    [{ ...first, replay_stream_id: 'other' }],
    [{ ...first, event_id: 'wrong' }],
    [{ ...first, canonical_event_bytes: first.canonical_event_bytes + ' ' }],
  ]) {
    assert.throws(() => decodeCommits(rows))
  }
})
