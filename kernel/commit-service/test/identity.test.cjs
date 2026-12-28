const test = require('node:test')
const assert = require('node:assert/strict')
const { computeCanonicalHash: hash } = require('../src/engines/identity_engine')

test('key order is immaterial', () => assert.equal(hash({ b: 1, a: 2 }), hash({ a: 2, b: 1 })))
test('array order matters', () => assert.notEqual(hash([1, 2]), hash([2, 1])))

const vectors = [
  [
    { z: [{ b: 2, a: 1 }, null], a: 'é🍏' },
    '{"a":"é🍏","z":[{"a":1,"b":2},null]}',
    'd8a051e217371ac0e6d6e5a56a0b9eb2d7aeb8949f51ce7ac1ab16ec78e784aa',
  ],
  [
    { a: 'é🍏', z: [{ a: 1, b: 2 }, null] },
    '{"a":"é🍏","z":[{"a":1,"b":2},null]}',
    'd8a051e217371ac0e6d6e5a56a0b9eb2d7aeb8949f51ce7ac1ab16ec78e784aa',
  ],
  [[2, 1], '[2,1]', 'af1a1fc110b6094c48582b0ef83553cb7908d7a4365424eef28e76ef6c88d630'],
  [null, 'null', '74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b'],
  [true, 'true', 'b5bea41b6c623f7c09f1bf24dcae58ebab3c0cdd90ad966bc43a45b44867e12b'],
  [42, '42', '73475cb40a568e8da8a045ced110137e159f890ac4da883b6b17dc651b3a8049'],
  ['笑', '"笑"', 'f7586540e743302fe4fbba2b03b6b4b01cba3b21eb04afdc96b5593cd3988ef2'],
]
test('canonical bytes and IDs match original vectors', () => {
  const { canonicalize } = require('../src/engines/canonical_engine')
  for (const [input, bytes, id] of vectors) {
    assert.equal(JSON.stringify(canonicalize(input)), bytes)
    assert.equal(hash(input), id)
  }
})
test('no malformed tracked service paths', () => {
  const paths = require('node:child_process').execFileSync('git', ['ls-files'], { encoding: 'utf8' })
  assert.ok(!paths.split('/').includes(['touch', 'src'].join(' ')))
})
