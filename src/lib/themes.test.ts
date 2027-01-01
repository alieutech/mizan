import assert from 'node:assert/strict'
import { test } from 'node:test'
import { THEMES, ayahsOf, findTheme } from './themes.ts'

test('every subject has a name in both languages and its own ayahs', () => {
  assert.equal(new Set(THEMES.map(({ id }) => id)).size, THEMES.length)
  for (const { id, en, ar, ayahs } of THEMES) {
    assert.ok(en && ar, id)
    assert.ok(ayahs.length > 0, id)
    assert.equal(new Set(ayahs).size, ayahs.length, id)
    for (const key of ayahs) assert.match(key, /^([1-9]|[1-9]\d|10\d|11[0-4]):[1-9]\d{0,2}$/)
  }
})

test('two subjects give each ayah once, and six at most', () => {
  const keys = ayahsOf([findTheme('hardship')!, findTheme('worry')!])
  assert.deepEqual(keys, ['94:5', '94:6', '2:286', '65:3', '13:28', '9:51'])
})

test('an unknown subject is not found', () => assert.equal(findTheme('fatwa'), undefined))
