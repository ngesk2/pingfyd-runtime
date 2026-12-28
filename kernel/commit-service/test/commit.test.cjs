const test = require('node:test')
const assert = require('node:assert/strict')
const { Pool } = require('pg')
const { commitArtifact } = require('../src/api/commit_controller')
const { computeCanonicalHash } = require('../src/engines/identity_engine')
const artifact = { artifact_type: 'test', content: [1, null] }
const id = computeCanonicalHash(artifact)
const { commitEnvelope, stream } = require('../src/events/commit_bridge')
const parents = ['a'.repeat(64), 'b'.repeat(64)]
const created_at = new Date('2026-06-07T00:00:00Z')
const envelope = commitEnvelope(
  { event_type: 'artifact_commit', artifact_id: null, payload: { artifactId: id }, created_at },
  artifact,
  parents,
)
const steps = [
  'connect',
  'BEGIN',
  'LOCK',
  'SELECT',
  'replay_artifacts',
  'edge1',
  'edge2',
  'position',
  'replay_events',
  'COMMIT',
]
const params = {
  replay_artifacts: [id, id.toUpperCase(), JSON.stringify(parents)],
  edge1: [parents[0], id],
  edge2: [parents[1], id],
  position: [stream, parents.map((p) => 'evt-' + p)],
  replay_events: ['evt-' + id, envelope.toBytes(), 3, stream],
}

async function exercise(t, fail, input = parents) {
  process.env.DATABASE_URL = 'postgres://unused/ledger_test'
  const trace = [],
    replies = []
  let status = 200,
    edge = 0
  async function step(name, args) {
    trace.push(name)
    assert.deepEqual(args, params[name])
    await new Promise((resolve) => setImmediate(resolve))
    assert.equal(replies.length, 0)
    if (name === fail || (fail === 'rollback' && ['replay_events', 'ROLLBACK'].includes(name))) {
      throw new Error('private detail')
    }
    return {
      command: name === 'COMMIT' && fail === 'abort' ? 'ROLLBACK' : name,
      rowCount: 1,
      rows: name === 'position' ? [{ created_at, seq: 3, found: 2 }] : [],
    }
  }
  const client = {
    query(sql, args) {
      const name = sql.startsWith('SELECT CURRENT')
        ? 'position'
        : sql.startsWith('INSERT')
          ? sql.split(' ')[2].split('(')[0]
          : sql.split(' ')[0]
      return step(name === 'lineage_edges' ? 'edge' + ++edge : name, args)
    },
    release(discard) {
      trace.push(discard ? 'discard' : 'release')
    },
  }
  t.mock.method(Pool.prototype, 'connect', async () => {
    await step('connect')
    return client
  })
  await commitArtifact(
    { body: { artifact, lineage: { parents: input } } },
    {
      status(n) {
        status = n
        return this
      },
      json(body) {
        trace.push('response')
        replies.push({ status, body })
      },
    },
  )
  console.log(trace.join(' > '))
  return { trace, replies }
}

test('all writes and commit precede one success', async (t) => {
  const { trace, replies } = await exercise(t)
  assert.deepEqual(trace, [...steps, 'release', 'response'])
  assert.deepEqual(replies, [{ status: 200, body: { accepted: true, artifact_id: id } }])
})
for (const fault of [...steps, 'rollback', 'abort']) {
  test('fail closed at ' + fault, async (t) => {
    const { trace, replies } = await exercise(t, fault)
    const index = steps.indexOf({ rollback: 'replay_events', abort: 'COMMIT' }[fault] || fault)
    assert.deepEqual(trace, [
      ...steps.slice(0, index + 1),
      ...(index > 1 ? ['ROLLBACK'] : []),
      ...(index ? ['discard'] : []),
      'response',
    ])
    assert.deepEqual(replies, [
      { status: 400, body: { accepted: false, error: 'Artifact commit failed' } },
    ])
  })
}
for (const [parents, error] of [
  [[id], 'Lineage cycle detected'],
  [['a', 'a'], 'Duplicate parent lineage detected'],
]) {
  test(error, async (t) => {
    const { trace, replies } = await exercise(t, null, parents)
    assert.deepEqual(trace, ['response'])
    assert.deepEqual(replies, [{ status: 400, body: { accepted: false, error } }])
  })
}

test('absent binding fails before connect', async (t) => {
  delete process.env.DATABASE_URL
  const connect = t.mock.method(Pool.prototype, 'connect', () => {
    throw Error('unexpected')
  })
  await assert.rejects(
    require('../src/persistence/db').withTransaction(async () => {}),
    /Missing database binding/,
  )
  assert.equal(connect.mock.callCount(), 0)
})
