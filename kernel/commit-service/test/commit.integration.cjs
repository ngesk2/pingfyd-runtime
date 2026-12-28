const assert = require('node:assert/strict')
const { once } = require('node:events')
const { fork } = require('node:child_process')
const { Client } = require('pg')
const { computeCanonicalHash: hash } = require('../src/engines/identity_engine')
const { decodeCommits, readCommitStream } = require('../src/events/commit_bridge')
const route = '/kernel/commit'

if (process.argv[2] === 'listener') {
  const app = require('express')()
  app.use(require('express').json())
  app.post(route, require('../src/api/commit_controller').commitArtifact)
  const server = app.listen(0, '127.0.0.1', () => process.send(server.address().port))
} else {
  require('node:test')('independent ledger visibility and atomicity', async (t) => {
    const url = new URL(process.env.TEST_DATABASE_URL || 'about:blank')
    assert.ok(
      ['postgres:', 'postgresql:'].includes(url.protocol) &&
        url.hostname === '127.0.0.1' &&
        url.pathname === '/ledger_test' &&
        !url.search,
      'require disposable loopback TEST_DATABASE_URL for ledger_test',
    )
    const schema = 'proof_' + require('node:crypto').randomBytes(10).toString('hex')
    const lab = schema + '_lab',
      writer = schema + '_writer'
    const reader = new Client({ connectionString: url.href })
    await reader.connect()
    const query = async (sql, args) => (await reader.query(sql, args)).rows
    let child, port
    async function stop() {
      if (child && child.exitCode === null && !child.signalCode) {
        child.kill()
        await once(child, 'exit')
      }
    }
    t.after(async () => {
      await stop()
      try {
        await query('DROP SCHEMA IF EXISTS ' + schema + ' CASCADE')
        await query('DROP ROLE IF EXISTS ' + lab + ', ' + writer)
      } finally {
        await reader.end()
      }
    })
    await query('CREATE SCHEMA ' + schema)
    await query('SET search_path TO ' + schema)
    const file = (name) => require('node:fs').readFileSync(__dirname + '/' + name, 'utf8')
    for (const name of ['schema', 'index'])
      await query(file('../../../certification/reports/postgres_' + name + '_freeze.sql'))
    await query('CREATE ROLE ' + lab + '; CREATE ROLE ' + writer)
    await query('GRANT USAGE ON SCHEMA ' + schema + ' TO ' + lab + ', ' + writer)
    await query('GRANT ALL ON ALL TABLES IN SCHEMA ' + schema + ' TO ' + lab)
    await query('GRANT ALL ON ALL SEQUENCES IN SCHEMA ' + schema + ' TO ' + lab)
    await query(
      file('../src/persistence/commit_grants.sql')
        .replaceAll('lab_writer', lab)
        .replaceAll('commit_writer', writer),
    )
    await query('SET ROLE ' + lab)
    for (const table of ['replay_artifacts', 'lineage_edges', 'replay_events']) {
      await assert.rejects(query('INSERT INTO ' + table + ' DEFAULT VALUES'), { code: '42501' })
    }
    await query('RESET ROLE')
    url.searchParams.set('options', '-c search_path=' + schema + ' -c role=' + writer)
    async function start() {
      child = fork(__filename, ['listener'], { env: { ...process.env, DATABASE_URL: url.href } })
      ;[port] = await once(child, 'message', { signal: AbortSignal.timeout(15000) })
    }
    await start()
    const artifact = (name) => ({
      artifact_type: 'proof',
      content: { name, nested: [null, 1, { ok: true }] },
    })
    const parents = ['A', 'B'].map(artifact)
    const ids = parents.map(hash)
    async function post(a, parents) {
      const body = { artifact: a, lineage: parents && { parents } }
      const r = await fetch('http://127.0.0.1:' + port + route, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      })
      const result = await r.json()
      console.log({ body: JSON.stringify(body), expected: hash(a), status: r.status, result })
      if (r.ok) assert.deepEqual(result, { accepted: true, artifact_id: hash(a) })
      else {
        assert.equal(r.status, 400)
        assert.equal(result.accepted, false)
        assert.equal(typeof result.error, 'string')
      }
      return result
    }
    for (const a of parents) assert.ok((await post(a)).accepted)
    const events = () => query('SELECT * FROM replay_events ORDER BY event_sequence')
    async function read(a) {
      const id = hash(a)
      const rows = await query('SELECT * FROM replay_artifacts WHERE artifact_id=$1', [id])
      const edges = await query('SELECT * FROM lineage_edges WHERE child_id=$1 ORDER BY id', [id])
      for (const edge of edges) {
        assert.equal(edge.edge_type, 'derivation')
        assert.ok(Number.isInteger(edge.id))
      }
      const envelopes = decodeCommits(await events()).filter(
        (e) => e.getPayload().artifact_id === id,
      )
      return [
        rows.map((r) => [r.artifact_hash, JSON.parse(r.artifact_lineage)]),
        edges.map((e) => e.parent_id),
        envelopes.map((e) => [
          e.getPayload().artifact_id,
          JSON.parse(Buffer.from(e.getPayload().artifact_bytes, 'base64')),
          e.getLineage().parent_event_ids,
        ]),
      ]
    }
    const expected = (a, p = []) => [[[hash(a).toUpperCase(), p]], p, [[hash(a), a, p]]]
    const linked = artifact('linked'),
      root = artifact('root')
    const actual = []
    for (const [a, p] of [[linked, ids], [root]]) {
      assert.ok((await post(a, p)).accepted)
      actual.push(await read(a))
    }
    assert.deepEqual(actual, [expected(linked, ids), expected(root)])
    await stop()
    await start()
    assert.deepEqual(await read(linked), expected(linked, ids))
    assert.deepEqual(await read(root), expected(root))
    for (const content of [null, 'text', [1, { x: true }], false, 123]) {
      const a = { artifact_type: 'scalar', content }
      assert.ok((await post(a)).accepted)
      assert.deepEqual(await read(a), expected(a))
    }
    assert.equal((await post({ ...root, extra: true })).error, 'Invalid artifact')
    const snapshot = async () =>
      Promise.all(
        ['replay_artifacts', 'lineage_edges', 'replay_events'].map((table) =>
          query('SELECT * FROM ' + table + ' ORDER BY 1,2'),
        ),
      )
    async function rejected(a, p) {
      const before = await snapshot()
      assert.equal((await post(a, p)).error, 'Artifact commit failed')
      assert.deepEqual(await snapshot(), before)
      console.log('unchanged all tables', a.content.name)
    }
    await rejected(linked, ids)
    assert.ok((await post(root)).accepted)
    assert.deepEqual(await read(root), expected(root))
    const conflict = artifact('conflict')
    await query("INSERT INTO replay_artifacts VALUES ($1,$2,'[]')", [
      hash(conflict),
      'F'.repeat(64),
    ])
    await rejected(conflict)
    await query(
      "ALTER TABLE lineage_edges ADD CONSTRAINT fault CHECK(parent_id <> '" +
        ids[1] +
        "') NOT VALID",
    )
    await rejected(artifact('second edge'), ids)
    await query('ALTER TABLE lineage_edges DROP CONSTRAINT fault')
    await query('ALTER TABLE replay_events ADD CONSTRAINT fault CHECK(false) NOT VALID')
    await rejected(artifact('event'), ids)
    await query('ALTER TABLE replay_events DROP CONSTRAINT fault')
    await rejected(artifact('unknown'), ['f'.repeat(64)])
    console.log(
      await query(`SELECT version(),current_setting('synchronous_commit') AS sync,
      current_setting('fsync') AS fsync,current_user`),
    )
    console.log(
      JSON.stringify(
        await query(`SELECT table_name,column_name,data_type,is_nullable
      FROM information_schema.columns WHERE table_schema=current_schema()`),
      ),
    )
    console.log(
      await query(`SELECT conname,pg_get_constraintdef(oid) AS definition
      FROM pg_constraint WHERE connamespace=current_schema()::regnamespace`),
    )
    console.log(
      await query(
        `SELECT trigger_name FROM information_schema.triggers WHERE trigger_schema=current_schema()`,
      ),
    )
    await query(
      "INSERT INTO lineage_edges(parent_id,child_id,edge_type) SELECT i::text,(i+1)::text,'derivation' FROM generate_series(1,10000) i",
    )
    const before = await snapshot()
    const opposite = await Promise.all(parents.map((a, i) => post(a, [ids[1 - i]])))
    assert.equal(opposite.filter((r) => r.accepted).length, 0)
    assert.deepEqual(await snapshot(), before)
    const target = artifact('race')
    await query('BEGIN')
    await query('LOCK TABLE lineage_edges IN SHARE ROW EXCLUSIVE MODE')
    const startTime = performance.now()
    const racing = Promise.all(ids.map((id) => post(target, [id])))
    let waiting = 0
    try {
      while (waiting < 2 && performance.now() - startTime < 5000) {
        await new Promise((resolve) => setTimeout(resolve, 10))
        waiting = (
          await query(
            "SELECT pid FROM pg_locks WHERE relation='lineage_edges'::regclass AND NOT granted AND mode='ShareRowExclusiveLock'",
          )
        ).length
      }
      console.log('queued', waiting, 'elapsed ms', performance.now() - startTime)
    } finally {
      await query('COMMIT')
    }
    const results = await racing
    console.log('race including 10k edges ms', performance.now() - startTime)
    assert.equal(waiting, 2)
    assert.equal(results.filter((r) => r.accepted).length, 1)
    const win = results.findIndex((r) => r.accepted)
    assert.deepEqual(await read(target), expected(target, [ids[win]]))
    const stream = await readCommitStream(reader)
    const { DeterministicReplayEngine } = require('../../../runtime/replay/deterministic_replay_engine')
    const { ReplayVerification } = require('../../../runtime/replay/replay_verification')
    const result = new DeterministicReplayEngine().replay(stream)
    assert.deepEqual(result.violations, [])
    assert.equal(result.artifact_count, 10)
    assert.deepEqual(result.state.artifacts.get(hash(linked)).artifact_lineage, ids)
    assert.equal(result.lineage_graph.edges.length, 3)
    assert.ok(new ReplayVerification().verifyReproducibility(stream, 5))
    console.log(
      'bridge',
      result.artifact_count,
      result.lineage_graph.edges.length,
      result.witness_root,
    )
  })
}
