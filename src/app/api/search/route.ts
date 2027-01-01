import { NextRequest, NextResponse } from 'next/server'
import { searchAyahs } from '@/lib/quranApi'

export async function GET(req: NextRequest) {
  const query = (req.nextUrl.searchParams.get('q') ?? '').trim().slice(0, 100)
  if (!query) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  try {
    return NextResponse.json({ ayahs: await searchAyahs(query) })
  } catch (error) {
    console.error('Search:', error)
    return NextResponse.json({ error: 'no-quran' }, { status: 502 })
  }
}
