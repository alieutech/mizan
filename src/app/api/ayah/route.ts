import { NextRequest, NextResponse } from 'next/server'
import { getAyahs } from '@/lib/quranApi'

export async function GET(req: NextRequest) {
  try {
    const [ayah] = await getAyahs([req.nextUrl.searchParams.get('key') ?? ''])
    return NextResponse.json({ ayah })
  } catch (error) {
    console.error('Ayah:', error)
    return NextResponse.json({ error: 'no-quran' }, { status: 502 })
  }
}
