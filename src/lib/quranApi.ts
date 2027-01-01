import type { Ayah, QuranChapter } from './types'

/**
 * The only source of Quran text, translations and tafsir in Mizan.
 * Docs: https://api-docs.quran.foundation
 *
 * Nothing here makes up for missing data. An ayah without its Arabic is not shown at all,
 * and one without its translation is shown with a note that it is missing.
 */

const env = (name: string, fallback: string) => (process.env[name] || fallback).trim()
const QF_AUTH_URL = env('QF_AUTH_URL', 'https://oauth2.quran.foundation/oauth2/token')
const QF_API_URL = env('QF_API_URL', 'https://apis.quran.foundation/content/api/v4')
const PUBLIC_API_URL = env('QURAN_PUBLIC_API_URL', 'https://api.quran.com/api/v4')

const SAHIH_INTERNATIONAL = 20
const IBN_KATHIR_ENGLISH = 169

const TIMEOUT_MS = 8000
const ONE_HOUR = 3600

let cachedToken: { token: string; expiresAt: number } | null = null

async function getAccessToken(clientId: string, clientSecret: string): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) return cachedToken.token
  const res = await fetch(QF_AUTH_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
    },
    body: 'grant_type=client_credentials&scope=content',
    cache: 'no-store',
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!res.ok) throw new Error(`Quran Foundation refused the credentials: ${res.status}`)
  const data = await res.json()
  cachedToken = { token: data.access_token, expiresAt: Date.now() + (data.expires_in - 60) * 1000 }
  return cachedToken.token
}

async function getJson(url: string, headers: Record<string, string> = {}) {
  const res = await fetch(url, {
    headers,
    next: { revalidate: ONE_HOUR },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`)
  return res.json()
}

/** Asks Quran Foundation, and the public Quran.com API when there are no credentials or that fails. */
async function quranFetch(path: string) {
  const clientId = process.env.QF_CLIENT_ID?.trim()
  const clientSecret = process.env.QF_CLIENT_SECRET?.trim()
  if (clientId && clientSecret) {
    try {
      const token = await getAccessToken(clientId, clientSecret)
      return await getJson(`${QF_API_URL}${path}`, { 'x-auth-token': token, 'x-client-id': clientId })
    } catch (error) {
      cachedToken = null
      console.error('Quran Foundation API:', error)
    }
  }
  return getJson(`${PUBLIC_API_URL}${path}`)
}

const ENTITIES: Record<string, string> = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }

/** The words alone. The number of a footnote is removed together with its tag. */
export function plainText(html: string): string {
  return html
    .replace(/<sup[^>]*>.*?<\/sup>/gs, '')
    .replace(/<[^>]*>/g, '')
    .replace(/&(nbsp|amp|lt|gt|quot|#39);/g, entity => ENTITIES[entity])
    .trim()
}

const isAyahKey = (key: string) => /^\d{1,3}:\d{1,3}$/.test(key)

export async function getChapters(): Promise<QuranChapter[]> {
  const { chapters } = await quranFetch('/chapters?language=en')
  if (!chapters?.length) throw new Error('No chapters received')
  return chapters
}

function toAyah(verse: any, surahName: string): Ayah {
  if (!verse?.text_uthmani) throw new Error(`No Arabic text received for ${verse?.verse_key}`)
  const translation = verse.translations?.find((one: any) => one.resource_id === SAHIH_INTERNATIONAL)?.text
  return {
    verse_key: verse.verse_key,
    surah_name: surahName,
    arabic: verse.text_uthmani,
    translation: translation ? plainText(translation) : null,
  }
}

const FIELDS = `language=en&words=false&translations=${SAHIH_INTERNATIONAL}&fields=text_uthmani`

/** In the order asked for. Fails as a whole when one of them cannot be had. */
export async function getAyahs(keys: readonly string[]): Promise<Ayah[]> {
  if (!keys.every(isAyahKey)) throw new Error('Not the key of an ayah')
  const chapters = await getChapters()
  return Promise.all(
    keys.map(async key => {
      const { verse } = await quranFetch(`/verses/by_key/${key}?${FIELDS}`)
      const surah = chapters.find(({ id }) => id === Number(key.split(':')[0]))
      return toAyah(verse, surah?.name_simple ?? '')
    }),
  )
}

const PER_PAGE = 50

export async function getChapterAyahs(id: number): Promise<Ayah[]> {
  const chapter = (await getChapters()).find(one => one.id === id)
  if (!chapter) throw new Error(`No chapter ${id}`)
  const pages = Array.from({ length: Math.ceil(chapter.verses_count / PER_PAGE) }, (_, index) => index + 1)
  const parts = await Promise.all(
    pages.map(page => quranFetch(`/verses/by_chapter/${id}?${FIELDS}&page=${page}&per_page=${PER_PAGE}`)),
  )
  const ayahs = parts.flatMap(({ verses }) => verses.map((verse: any) => toAyah(verse, chapter.name_simple)))
  if (ayahs.length !== chapter.verses_count) throw new Error(`Chapter ${id} is incomplete`)
  return ayahs
}

/** The whole commentary, as paragraphs. Null when there is none for this ayah. */
export async function getTafsir(key: string): Promise<string[] | null> {
  if (!isAyahKey(key)) throw new Error('Not the key of an ayah')
  const { tafsir } = await quranFetch(`/tafsirs/${IBN_KATHIR_ENGLISH}/by_ayah/${key}`)
  const paragraphs = (tafsir?.text ?? '')
    .split(/<\/(?:p|h\d|div|li)>|<br\s*\/?>|\n/)
    .map(plainText)
    .filter(Boolean)
  return paragraphs.length > 0 ? paragraphs : null
}

/** Ayahs that hold the words. Their text is fetched like any other, not taken from the search. */
export async function searchAyahs(query: string): Promise<Ayah[]> {
  const { search } = await quranFetch(`/search?q=${encodeURIComponent(query)}&size=10&language=en`)
  return getAyahs((search?.results ?? []).map((result: any) => result.verse_key))
}
