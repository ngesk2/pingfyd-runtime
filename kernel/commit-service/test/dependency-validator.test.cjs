const assert = require('node:assert/strict')
const test = require('node:test')
const fs = require('node:fs')
const path = require('node:path')
const { spawnSync } = require('node:child_process')
const tool = path.resolve('../../tools/dependency-guard/dependency-validator.ts')
const runner = [
  require.resolve('ts-node/dist/bin.js'),
  '--project',
  path.resolve('tsconfig.json'),
  '--transpile-only',
]
function run(cwd, args, code) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [...runner, ...args], {
    cwd,
    encoding: 'utf8',
  })
  console.log({ args: args.slice(1), status, stdout, stderr })
  assert.equal(status, code, stderr)
  if (code) {
    assert.equal(stdout, '')
    assert.ok(stderr.trim())
  } else assert.equal(stderr, '')
  return code ? stderr : stdout
}
test('dependency guard CLI and silent library', (t) => {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'guard '))
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }))
  const cli = (code, ...args) => run(dir, [tool, ...args], code)
  const target = 'source tree'
  const nested = path.join(dir, target, 'nested')
  fs.mkdirSync(nested, { recursive: true })
  const file = path.join(nested, 'bad.ts')
  fs.writeFileSync(file, "import app from 'express'\nprocess.env.X")
  const findings = cli(1, target).trim().split('\n')
  assert.deepEqual(findings, [file + ': accesses process.env', file + ': imports express'])
  assert.equal(
    run(
      dir,
      [
        '-e',
        `const m=require(${JSON.stringify(tool)});require('assert').equal(m.validateReplayDependencies('source tree').length,2)`,
      ],
      0,
    ),
    '',
  )
  fs.writeFileSync(file, 'export const ok = true')
  fs.writeFileSync(path.join(nested, 'good.js'), 'module.exports = {}')
  assert.match(cli(0, target), /2 files/)
  for (const args of [[], [' '], [target, target], ['missing'], [file]]) cli(2, ...args)
  fs.mkdirSync(path.join(dir, 'empty'))
  cli(2, 'empty')
  if (process.getuid() !== 0) {
    fs.chmodSync(file, 0)
    assert.match(cli(2, target), /EACCES/)
    fs.chmodSync(file, 0o600)
  }
  fs.symlinkSync('missing.js', path.join(nested, 'broken.js'))
  cli(2, target)
})
