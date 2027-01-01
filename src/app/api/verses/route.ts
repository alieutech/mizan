import { NextRequest, NextResponse } from 'next/server'
import { matchThemes } from '@/lib/matchThemes'
import { getAyahs } from '@/lib/quranApi'
import { isAllowed } from '@/lib/rateLimit'
import { ayahsOf, findTheme, type Theme } from '@/lib/themes'
import type { MatchResponse } from '@/lib/types'

const MAX_CHARS = 600

const failure = (error: 'invalid' | 'too-many' | 'no-theme' | 'no-match' | 'no-quran', status: number, urgent = false) =>
  NextResponse.json({ error, urgent }, { status })

async function answer(themes: Theme[], urgent: boolean) {
  try {
    const ayahs = await getAyahs(ayahsOf(themes))
    return NextResponse.json<MatchResponse>({ themes: themes.map(({ id }) => id), urgent, ayahs })
  } catch (error) {
    console.error('Ayahs:', error)
    return failure('no-quran', 502, urgent)
  }
}

/** A subject that the person chose. No AI is used. */
export async function GET(req: NextRequest) {
  const theme = findTheme(req.nextUrl.searchParams.get('theme') ?? '')
  return theme ? answer([theme], false) : failure('invalid', 400)
}

/** What the person wrote. AI finds the subject, and the ayahs come from our list. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const situation = typeof body?.situation === 'string' ? body.situation.trim() : ''
  if (!situation || situation.length > MAX_CHARS) return failure('invalid', 400)
  if (!isAllowed(req.headers.get('x-real-ip') ?? 'unknown')) return failure('too-many', 429)
  try {
    const { themes, urgent } = await matchThemes(situation)
    return themes.length > 0 ? await answer(themes, urgent) : failure('no-theme', 422, urgent)
  } catch (error) {
    // Never what the person wrote: the page promises that it is not kept.
    console.error('Matching:', error instanceof Error ? error.message : 'unknown')
    return failure('no-match', 503)
  }
}
