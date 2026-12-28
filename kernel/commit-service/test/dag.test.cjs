const test = require('node:test')
const assert = require('node:assert/strict')
const { validateLineage, validateGraph } = require('../src/validation/dag_validator')
const check = (edges, p, c) =>
  validateGraph(
    edges.map(([parent_id, child_id]) => ({ parent_id, child_id })),
    p,
    c,
  )
const chain = ['AB', 'BC']
test('local validation', () => {
  assert.equal(validateLineage(['a'], 'b'), true)
  assert.throws(() => validateLineage(['a'], 'a'), { message: 'Lineage cycle detected' })
  assert.throws(() => validateLineage(['a', 'a'], 'b'), { message: 'Duplicate parent lineage detected' })
})
for (const [label, edges, p, c] of [
  ['closing chain', chain, ['C'], 'A'],
  ['opposite', ['AB'], ['B'], 'A'],
  ['mixed', chain, ['X', 'C', 'Y'], 'A'],
  ['disconnected cycle', ['AB', 'BA'], [], 'X'],
])
  test(label, () => assert.throws(() => check(edges, p, c), { message: 'Lineage cycle detected' }))
test('diamond, shared ancestor, duplicate edges, disjoint DAG and empty', () => {
  assert.equal(check(['AB', 'AB', 'AC', 'XY', 'BD'], ['B', 'C'], 'D'), true)
  assert.equal(check([], [], 'X'), true)
})
test('long chain', () => {
  const edges = Array.from({ length: 100000 }, (_, i) => [String(i), String(i + 1)])
  console.time('100k edges')
  assert.equal(check(edges, ['100000'], 'end'), true)
  console.timeEnd('100k edges')
})
