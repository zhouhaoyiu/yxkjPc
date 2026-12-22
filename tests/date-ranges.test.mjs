import assert from 'node:assert/strict'
import test from 'node:test'

import { shortcuts } from '../src/components/share.ts'

test('date shortcuts span 7, 30 and 90 days across a leap day and year boundary', (t) => {
  const end = '2024-03-01T12:00:00.000Z'
  t.mock.timers.enable({ apis: ['Date'], now: Date.parse(end) })
  const expected = [
    ['上周', '2024-02-23'], ['上个月', '2024-01-31'], ['前三个月', '2023-12-02']
  ]
  assert.deepEqual(shortcuts.map(s => s.text), expected.map(([text]) => text))
  shortcuts.forEach((s, i) => {
    const [start, finish] = s.value()
    assert.equal(start.toISOString(), expected[i][1] + 'T12:00:00.000Z')
    assert.equal(finish.toISOString(), end)
  })
})

test('a new selection uses the current time without mutating the previous range', (t) => {
  const now = Date.UTC(2025, 0, 15)
  t.mock.timers.enable({ apis: ['Date'], now })
  const first = shortcuts[0].value()
  t.mock.timers.tick(60000)
  const second = shortcuts[0].value()
  assert.equal(first[1].getTime(), now)
  assert.equal(second[1].getTime(), now + 60000)
  assert.equal(second[0].getTime() - first[0].getTime(), 60000)
})
