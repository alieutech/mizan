'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Bookmark, BookOpen, ChevronLeft, Search, Sparkles, X, type LucideIcon } from 'lucide-react'
import AyahCard from '@/components/AyahCard'
import Onboarding from '@/components/Onboarding'
import { type Lang, translations, type Translations } from '@/lib/i18n'
import { THEMES, findTheme } from '@/lib/themes'
import type { Ayah, MatchResponse, QuranChapter, SavedVerse } from '@/lib/types'

const MAX_CHARS = 600
type View = 'home' | 'chapters' | 'search' | 'saved'
type ErrorCode = keyof Translations['errors']

const spinner = <span className="w-4 h-4 border-2 border-parchment/30 border-t-parchment rounded-full animate-spin" />

function SkeletonCard() {
  return (
    <div className="bg-parchment-card border border-gold/10 rounded-2xl p-4 sm:p-6 space-y-4 animate-pulse">
      <div className="h-3 bg-gold/10 rounded-full w-28" />
      <div className="h-7 bg-gold/10 rounded-lg w-full" />
      <div className="h-7 bg-gold/10 rounded-lg w-2/3 ms-auto" />
      <div className="h-3 bg-gold/10 rounded-full w-5/6" />
    </div>
  )
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="text-sm text-red-200 bg-red-900/30 border border-red-700/40 rounded-xl px-4 py-3">
      {children}
    </p>
  )
}

function NavBtn({
  active, onClick, icon: Icon, label, count = 0,
}: {
  active: boolean; onClick: () => void; icon: LucideIcon; label: string; count?: number
}) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      className={`flex items-center gap-1.5 px-2 sm:px-3 py-1.5 rounded-full border text-sm font-medium transition-all ${
        active ? 'border-gold bg-gold/10 text-gold' : 'border-transparent text-ink-muted hover:text-ink'
      }`}
    >
      <Icon size={15} />
      <span className="hidden sm:inline">{label}</span>
      {count > 0 && (
        <span className="bg-gold text-parchment text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center leading-none">
          {count > 9 ? '9+' : count}
        </span>
      )}
    </button>
  )
}

/** The data, or the reason why there is none. */
async function load<T>(url: string, init?: RequestInit): Promise<{ data?: T; error?: ErrorCode; urgent?: boolean }> {
  try {
    const res = await fetch(url, init)
    const body = await res.json()
    return res.ok ? { data: body } : { error: body.error, urgent: body.urgent }
  } catch {
    return { error: 'offline' }
  }
}

function readSaved(): SavedVerse[] {
  try {
    const saved = JSON.parse(localStorage.getItem('mizan_saved') ?? '[]')
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export default function Home() {
  const [view, setView] = useState<View>('home')
  const [lang, setLang] = useState<Lang>('en')
  const [showOnboarding, setShowOnboarding] = useState(false)

  const [situation, setSituation] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<(MatchResponse & { situation: string }) | null>(null)
  const [error, setError] = useState<ErrorCode | null>(null)
  const [urgent, setUrgent] = useState(false)
  const [daily, setDaily] = useState<Ayah | null>(null)
  const resultsRef = useRef<HTMLElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const [chapters, setChapters] = useState<QuranChapter[]>([])
  const [chapter, setChapter] = useState<QuranChapter | null>(null)
  const [chapterAyahs, setChapterAyahs] = useState<Ayah[]>([])
  const [chaptersError, setChaptersError] = useState<ErrorCode | null>(null)
  const openedChapter = useRef(0)

  const [query, setQuery] = useState('')
  const [searched, setSearched] = useState('')
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchResults, setSearchResults] = useState<Ayah[]>([])
  const [searchError, setSearchError] = useState<ErrorCode | null>(null)

  const [saved, setSaved] = useState<SavedVerse[]>([])

  const T = translations[lang]

  const showLang = (next: Lang) => {
    setLang(next)
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.lang = next
  }

  useEffect(() => {
    if (localStorage.getItem('mizan_lang') === 'ar') showLang('ar')
    if (!localStorage.getItem('mizan_welcomed')) setShowOnboarding(true)
    load<{ ayah: Ayah }>('/api/verse-of-day').then(({ data }) => setDaily(data?.ayah ?? null))

    // Mizan once saved texts written by AI. Those are never shown, but fetched again.
    const stored = readSaved()
    setSaved(stored.map(one => (one.source ? one : { ...one, arabic: '', translation: null })))
    for (const { verse_key } of stored.filter(one => !one.source)) {
      load<{ ayah: Ayah }>(`/api/ayah?key=${encodeURIComponent(verse_key)}`).then(({ data }) => {
        if (!data) return
        setSaved(now => {
          const next = now.map(one =>
            one.verse_key === verse_key ? { ...one, ...data.ayah, source: 'quran-foundation' as const } : one,
          )
          localStorage.setItem('mizan_saved', JSON.stringify(next))
          return next
        })
      })
    }
  }, [])

  const find = async (url: string, init: RequestInit | undefined, written: string) => {
    if (loading) return
    setLoading(true)
    setError(null)
    setUrgent(false)
    setResult(null)
    const { data, error, urgent } = await load<MatchResponse>(url, init)
    setLoading(false)
    setError(error ?? null)
    setUrgent(data?.urgent ?? urgent ?? false)
    if (!data) return
    setResult({ ...data, situation: written })
    setTimeout(() => resultsRef.current?.scrollIntoView({ block: 'start' }), 50)
  }

  const findWritten = (event: React.FormEvent) => {
    event.preventDefault()
    const written = situation.trim()
    if (!written) return
    find('/api/verses', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ situation: written }) }, written)
  }

  const openChapters = async () => {
    setView('chapters')
    setChapter(null)
    openedChapter.current = 0
    setChaptersError(null)
    if (chapters.length > 0) return
    const { data, error } = await load<{ chapters: QuranChapter[] }>('/api/chapters')
    setChapters(data?.chapters ?? [])
    setChaptersError(error ?? null)
  }

  const openChapter = async (one: QuranChapter) => {
    setChapter(one)
    setChapterAyahs([])
    setChaptersError(null)
    openedChapter.current = one.id
    window.scrollTo(0, 0)
    const { data, error } = await load<{ ayahs: Ayah[] }>(`/api/chapters/${one.id}`)
    if (openedChapter.current !== one.id) return // another was opened meanwhile
    setChapterAyahs(data?.ayahs ?? [])
    setChaptersError(error ?? null)
  }

  const search = async (event: React.FormEvent) => {
    event.preventDefault()
    const words = query.trim()
    if (!words || searchLoading) return
    setSearchLoading(true)
    setSearchResults([])
    const { data, error } = await load<{ ayahs: Ayah[] }>(`/api/search?q=${encodeURIComponent(words)}`)
    setSearchResults(data?.ayahs ?? [])
    setSearchError(error ?? null)
    setSearched(words)
    setSearchLoading(false)
  }

  const isSaved = (key: string) => saved.some(one => one.verse_key === key)

  const toggleSave = (ayah: Ayah, written = '') => {
    const next: SavedVerse[] = isSaved(ayah.verse_key)
      ? saved.filter(one => one.verse_key !== ayah.verse_key)
      : [{ ...ayah, situation: written, saved_at: new Date().toISOString(), source: 'quran-foundation' }, ...saved]
    setSaved(next)
    localStorage.setItem('mizan_saved', JSON.stringify(next))
  }

  const toggleLang = () => {
    const next: Lang = lang === 'en' ? 'ar' : 'en'
    showLang(next)
    localStorage.setItem('mizan_lang', next)
  }

  const closeOnboarding = (prompt?: string) => {
    localStorage.setItem('mizan_welcomed', '1')
    setShowOnboarding(false)
    if (prompt) setSituation(prompt)
    setTimeout(() => textareaRef.current?.focus(), 50)
  }

  const goHome = () => {
    setView('home')
    setResult(null)
    setSituation('')
    setError(null)
    setUrgent(false)
  }

  const card = (ayah: Ayah, more: { label?: string; note?: string; written?: string } = {}) => (
    <AyahCard
      key={ayah.verse_key}
      ayah={ayah}
      label={more.label}
      note={more.note}
      saved={isSaved(ayah.verse_key)}
      onToggleSave={() => toggleSave(ayah, more.written)}
      T={T}
    />
  )

  const place = (one: QuranChapter) => (one.revelation_place.toLowerCase().startsWith('mad') ? T.madinah : T.makkah)

  return (
    <div className="min-h-screen bg-parchment font-sans text-ink">
      {showOnboarding && <Onboarding T={T} onClose={closeOnboarding} />}

      <header className="sticky top-0 z-10 bg-parchment/95 backdrop-blur-sm border-b border-gold/15">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={goHome} aria-label="Mizan" className="flex items-center gap-2.5">
            <Image src="/images/mizan-logo.png" alt="" width={30} height={30} className="rounded-full" unoptimized />
            <span className="hidden sm:block font-semibold text-sm tracking-wide">Mizan</span>
          </button>
          <nav className="flex items-center gap-1 sm:gap-2">
            <NavBtn active={view === 'chapters'} onClick={openChapters} icon={BookOpen} label={T.surahs} />
            <NavBtn active={view === 'search'} onClick={() => setView('search')} icon={Search} label={T.search} />
            <NavBtn active={view === 'saved'} onClick={() => setView('saved')} icon={Bookmark} label={T.saved} count={saved.length} />
            <button
              onClick={toggleLang}
              aria-label={lang === 'en' ? 'العربية' : 'English'}
              className="px-2 py-1.5 rounded-full border border-gold/20 text-xs font-semibold text-gold hover:bg-gold/10 transition-all"
            >
              {lang === 'en' ? 'عر' : 'En'}
            </button>
          </nav>
        </div>
      </header>

      {view === 'saved' && (
        <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
          <div>
            <h1 className="font-playfair text-2xl mb-1">{T.yourCollection}</h1>
            <p className="text-sm text-ink-muted">{T.savedHere}</p>
          </div>
          {saved.length === 0 ? (
            <div className="text-center py-20 space-y-3">
              <Bookmark size={40} className="mx-auto text-ink-muted opacity-40" />
              <p className="font-medium">{T.emptyTitle}</p>
              <p className="text-sm text-ink-muted">{T.emptySub}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {saved.map(one => card(one, { note: one.situation && `${T.savedFor} ${one.situation}` }))}
            </div>
          )}
        </main>
      )}

      {view === 'chapters' && (
        <main className="max-w-3xl mx-auto px-4 py-10">
          {chapter ? (
            <>
              <button onClick={openChapters} className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-gold transition-colors mb-6">
                <ChevronLeft size={16} className="rtl:rotate-180" /> {T.allSurahs}
              </button>
              <div className="mb-6">
                <p className="text-xs text-gold font-semibold mb-1">{T.surah} {chapter.id}</p>
                <h1 className="font-playfair text-2xl">{chapter.name_simple}</h1>
                <p className="font-amiri text-2xl text-ink-muted mt-0.5" lang="ar">{chapter.name_arabic}</p>
                <p className="text-xs text-ink-muted mt-1">{T.ayahCount} {chapter.verses_count} · {place(chapter)}</p>
              </div>
              {chaptersError ? (
                <Notice>{T.errors[chaptersError]}</Notice>
              ) : (
                <div className="space-y-3">
                  {chapterAyahs.length > 0 ? chapterAyahs.map(ayah => card(ayah)) : [0, 1, 2, 3].map(i => <SkeletonCard key={i} />)}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="mb-6">
                <h1 className="font-playfair text-2xl mb-1">{T.browseQuran}</h1>
                <p className="text-sm text-ink-muted">{T.allSurahsSub}</p>
              </div>
              {chaptersError ? (
                <Notice>{T.errors[chaptersError]}</Notice>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {chapters.length === 0 && Array.from({ length: 12 }, (_, i) => (
                    <div key={i} className="bg-parchment-card border border-gold/10 rounded-xl h-28 animate-pulse" />
                  ))}
                  {chapters.map(one => (
                    <button
                      key={one.id}
                      onClick={() => openChapter(one)}
                      className="bg-parchment-card border border-gold/15 rounded-xl p-3 text-start hover:border-gold/40 transition-all"
                    >
                      <span className="flex justify-between text-xs mb-1.5">
                        <span className="font-bold text-gold">{one.id}</span>
                        <span className="text-ink-muted">{place(one)}</span>
                      </span>
                      <span className="block font-amiri text-lg text-ink" lang="ar">{one.name_arabic}</span>
                      <span className="block text-xs text-ink-light font-medium">{one.name_simple}</span>
                      <span className="block text-xs text-ink-muted mt-1">{T.ayahCount} {one.verses_count}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      )}

      {view === 'search' && (
        <main className="max-w-3xl mx-auto px-4 py-10">
          <h1 className="font-playfair text-2xl mb-1">{T.searchQuran}</h1>
          <p className="text-sm text-ink-muted mb-6">{T.searchSub}</p>
          <form onSubmit={search} className="flex gap-2 mb-8">
            <input
              autoFocus
              value={query}
              maxLength={100}
              aria-label={T.searchQuran}
              onChange={event => setQuery(event.target.value)}
              placeholder={T.searchPlaceholder}
              className="flex-1 min-w-0 bg-parchment-card border border-gold/25 rounded-xl px-4 py-3 text-base text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-gold/50"
            />
            <button
              type="submit"
              disabled={!query.trim() || searchLoading}
              className="flex items-center gap-2 bg-gold text-parchment px-5 py-3 rounded-xl text-sm font-semibold hover:bg-gold-light transition-colors disabled:opacity-50"
            >
              {searchLoading ? spinner : <Search size={15} />} {T.search}
            </button>
          </form>
          <div className="space-y-3" aria-live="polite">
            {searchLoading && [0, 1, 2].map(i => <SkeletonCard key={i} />)}
            {!searchLoading && searchError && <Notice>{T.errors[searchError]}</Notice>}
            {!searchLoading && !searchError && searched && searchResults.length === 0 && (
              <p className="text-center py-16 text-ink-muted">{T.noResults} {searched}</p>
            )}
            {searchResults.map(ayah => card(ayah))}
          </div>
        </main>
      )}

      {view === 'home' && (
        <main className="max-w-3xl mx-auto px-4 pb-16">
          <section className="text-center py-10 sm:py-16">
            <Image src="/images/mizan-logo.png" alt="" width={110} height={110} className="mx-auto mb-7 rounded-full shadow-xl" priority unoptimized />
            <h1 className="font-playfair text-2xl sm:text-3xl md:text-4xl mb-3 leading-snug whitespace-pre-line">{T.heroTitle}</h1>
            <p className="text-ink-muted text-sm max-w-sm mx-auto leading-relaxed">{T.heroSub}</p>
          </section>

          <form onSubmit={findWritten} className="space-y-4">
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={situation}
                maxLength={MAX_CHARS}
                aria-label={T.placeholder}
                onChange={event => setSituation(event.target.value)}
                placeholder={T.placeholder}
                rows={5}
                className="w-full bg-parchment-card border border-gold/25 rounded-2xl p-4 pb-9 text-ink placeholder:text-ink-muted resize-none focus:outline-none focus:ring-2 focus:ring-gold/50 text-base leading-relaxed"
              />
              <span className="absolute bottom-4 end-4 text-xs text-ink-muted" dir="ltr">{situation.length}/{MAX_CHARS}</span>
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">{T.aiNote}</p>
            <button
              type="submit"
              disabled={!situation.trim() || loading}
              className="flex items-center justify-center gap-2 bg-gold text-parchment w-full sm:w-auto mx-auto px-8 py-3.5 rounded-full text-sm font-semibold hover:bg-gold-light transition-colors disabled:opacity-50"
            >
              {loading ? spinner : <Sparkles size={15} />} {loading ? T.finding : T.findVerses}
            </button>
          </form>

          <section className="pt-10 space-y-3">
            <h2 className="text-sm font-semibold text-gold">{T.orChoose}</h2>
            <div className="flex flex-wrap gap-2">
              {THEMES.map(theme => (
                <button
                  key={theme.id}
                  disabled={loading}
                  onClick={() => find(`/api/verses?theme=${theme.id}`, undefined, '')}
                  className="px-3.5 py-2 rounded-full border border-gold/25 text-sm text-ink-light hover:bg-gold/10 hover:text-gold transition-colors disabled:opacity-50"
                >
                  {theme[lang]}
                </button>
              ))}
            </div>
          </section>

          <div className="pt-8 space-y-4">
            {urgent && <Notice>{T.urgent}</Notice>}
            {error && <Notice>{T.errors[error] ?? T.errors.offline}</Notice>}
            {loading && [0, 1, 2].map(i => <SkeletonCard key={i} />)}
          </div>

          {result && !loading && (
            <section ref={resultsRef} className="scroll-mt-20 space-y-4" aria-live="polite">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-playfair text-2xl">
                  {result.themes.map(id => findTheme(id)?.[lang]).join(lang === 'ar' ? '، ' : ', ')}
                </h2>
                <button onClick={goHome} className="flex items-center gap-1 text-sm text-ink-muted hover:text-ink flex-shrink-0">
                  <X size={14} /> {T.searchAgain}
                </button>
              </div>
              <p className="text-sm text-ink-light border border-gold/25 rounded-xl px-4 py-3">{T.listNote}</p>
              {result.ayahs.map(ayah => card(ayah, { written: result.situation }))}
            </section>
          )}

          {daily && !result && !loading && card(daily, { label: T.votd })}
        </main>
      )}

      <footer className="border-t border-gold/10 py-6">
        <div className="max-w-3xl mx-auto px-4 space-y-3 text-xs text-ink-muted">
          <p>{T.sources}</p>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>© 2026 Mizan · {T.hackathon}</span>
            <span className="flex gap-4">
              <Link href="/privacy" className="hover:text-gold transition-colors">{T.privacy}</Link>
              <Link href="/terms" className="hover:text-gold transition-colors">{T.terms}</Link>
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
