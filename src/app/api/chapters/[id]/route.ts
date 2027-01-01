import { NextRequest, NextResponse } from 'next/server'
import { getChapterAyahs } from '@/lib/quranApi'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  if (!Number.isInteger(id) || id < 1 || id > 114) return NextResponse.json({ error: 'invalid' }, { status: 400 })
  try {
    return NextResponse.json({ ayahs: await getChapterAyahs(id) })
  } catch (error) {
    console.error('Chapter:', error)
    return NextResponse.json({ error: 'no-quran' }, { status: 502 })
  }
}
