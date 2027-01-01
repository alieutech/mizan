import { connection, NextResponse } from 'next/server'
import { getChapters } from '@/lib/quranApi'

export async function GET() {
  await connection() // never built into the site, where a failed answer would stay
  try {
    return NextResponse.json({ chapters: await getChapters() })
  } catch (error) {
    console.error('Chapters:', error)
    return NextResponse.json({ error: 'no-quran' }, { status: 502 })
  }
}
