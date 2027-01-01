import { NextRequest, NextResponse } from 'next/server'
import { getTafsir } from '@/lib/quranApi'

export async function GET(req: NextRequest) {
  try {
    return NextResponse.json({ paragraphs: await getTafsir(req.nextUrl.searchParams.get('key') ?? '') })
  } catch (error) {
    console.error('Tafsir:', error)
    return NextResponse.json({ error: 'no-quran' }, { status: 502 })
  }
}
