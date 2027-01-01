import assert from 'node:assert/strict'
import { afterEach, test, mock } from 'node:test'
import { getAyahs, getChapterAyahs, getTafsir, plainText } from './quranApi.ts'

/** Answers each path of the API. The texts are placeholders, not Quran. */
function answer(paths: Record<string, unknown>) {
  return mock.method(globalThis, 'fetch', async (url: string) => {
    const path = Object.keys(paths).find(one => String(url).includes(one))
    return path ? Response.json(paths[path]) : new Response('', { status: 404 })
  })
}
afterEach(() => mock.restoreAll())

const chapters = { chapters: [{ id: 2, name_simple: 'Al-Baqarah', verses_count: 60 }] }

test('removes the number of a footnote with its tag', () => {
  assert.equal(plainText('words<sup foot_note=12>1</sup> &amp; <i>more</i>'), 'words & more')
})

test('takes the text and the right translation', async () => {
  answer({
    '/chapters?': chapters,
    '/by_key/2:1': {
      verse: {
        verse_key: '2:1',
        text_uthmani: 'arabic',
        translations: [{ resource_id: 1, text: 'other' }, { resource_id: 20, text: 'right' }],
      },
    },
  })
  assert.deepEqual(await getAyahs(['2:1']), [
    { verse_key: '2:1', surah_name: 'Al-Baqarah', arabic: 'arabic', translation: 'right' },
  ])
})

test('says that the translation is missing', async () => {
  answer({ '/chapters?': chapters, '/by_key/2:1': { verse: { verse_key: '2:1', text_uthmani: 'arabic' } } })
  assert.equal((await getAyahs(['2:1']))[0].translation, null)
})

test('fails without the Arabic, and for an ayah that does not exist', async () => {
  answer({ '/chapters?': chapters, '/by_key/2:1': { verse: { verse_key: '2:1' } } })
  await assert.rejects(getAyahs(['2:1']))
  await assert.rejects(getAyahs(['2:999']))
  await assert.rejects(getAyahs(['../chapters']))
})

test('a surah with ayahs missing is not shown as whole', async () => {
  const verses = Array.from({ length: 50 }, (_, i) => ({ verse_key: `2:${i + 1}`, text_uthmani: 'arabic' }))
  answer({ '/chapters?': chapters, 'page=1&': { verses }, 'page=2&': { verses: verses.slice(0, 10) } })
  assert.equal((await getChapterAyahs(2)).length, 60)
  answer({ '/chapters?': chapters, 'page=1&': { verses }, 'page=2&': { verses: [] } })
  await assert.rejects(getChapterAyahs(2), /incomplete/)
})

test('tafsir is whole, in paragraphs', async () => {
  const long = 'word '.repeat(500).trim()
  answer({ '/by_ayah/2:1': { tafsir: { text: `<h2>Title</h2><p>${long}</p>` } }, '/by_ayah/2:2': { tafsir: { text: '' } } })
  assert.deepEqual(await getTafsir('2:1'), ['Title', long])
  assert.equal(await getTafsir('2:2'), null)
})
