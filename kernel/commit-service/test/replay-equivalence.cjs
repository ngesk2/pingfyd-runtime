// Run each suite in isolation. Only module imports change for the baseline.
// Test 6 always inspects the actual source tree.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const root = path.resolve(__dirname, '../../..')
const suite = path.join(root, 'tests/replay/replay.test.ts')
const variant = process.argv[2]
if (variant) {
  const dir = path.join(root, variant, 'runtime/replay')
  const load = (name) => require(path.join(dir, name))
  const Engine = load('deterministic_replay_engine').DeterministicReplayEngine
  const Hash = load('canonical_hash_authority').CanonicalHashAuthority
  const Verification = load('replay_verification').ReplayVerification
  const original = Engine.prototype.replay
  const outputs = []
  Engine.prototype.replay = function (stream) {
    const result = original.call(this, stream)
    outputs.push({
      events: stream
        .getEvents()
        .map((event) => [event.getEventId(), new Hash().hashBytes(event.toBytes())]),
      result,
    })
    return result
  }
  const verify = Verification.prototype.verifyReproducibility
  Verification.prototype.verifyReproducibility = function (...args) {
    const verdict = verify.apply(this, args)
    outputs.push({ verdict })
    return verdict
  }
  process.on('exit', () =>
    fs.writeSync(1, JSON.stringify(outputs, (_, v) => (v instanceof Map ? [...v] : v)) + '\n'),
  )
  const source = fs
    .readFileSync(suite, 'utf8')
    .replaceAll("from '../../runtime/replay/", "from '" + dir + '/')
  const ts = require('typescript')
  const js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText
  const mod = new (require('node:module').Module)(suite)
  mod.filename = suite
  mod._compile(js, suite)
} else {
  const runs = ['replay-reference/dist', '.'].map((tree) => {
    const runner = tree === '.' ? [path.join(path.dirname(require.resolve('ts-node')), 'bin.js')] : []
    const run = spawnSync(process.execPath, [...runner, __filename, tree], {
      encoding: 'utf8',
    })
    console.log(tree, run.stdout, run.stderr)
    return run
  })
  for (const run of runs) {
    assert.equal(run.status, 0)
    assert.match(run.stdout, /Tests passed: 6\b/)
    const records = JSON.parse(run.stdout.trim().split('\n').at(-1))
    assert.equal(records.filter((r) => r.events?.length).length, 8)
    assert.equal(records.at(-1).verdict, true)
  }
  assert.equal(runs[0].stdout, runs[1].stdout)
  console.log('Identical suite output and eight replay results')
}
