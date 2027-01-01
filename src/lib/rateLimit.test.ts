import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isAllowed } from './rateLimit.ts'

test('stops the eleventh search in ten minutes, for that address only', () => {
  for (let i = 0; i < 10; i++) assert.equal(isAllowed('a', i), true)
  assert.equal(isAllowed('a', 20), false)
  assert.equal(isAllowed('b', 20), true)
  assert.equal(isAllowed('a', 10 * 60 * 1000 + 5), true)
})
