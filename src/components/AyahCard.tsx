'use client'

import { useRef, useState } from 'react'
import { Bookmark, BookmarkCheck, Check, ChevronDown, ChevronUp, Copy, Pause, Play } from 'lucide-react'
import type { Translations } from '@/lib/i18n'
import type { Ayah } from '@/lib/types'
import { getVerseAudioUrl } from '@/lib/utils'

const action = 'flex items-center gap-1.5 text-xs text-ink-muted hover:text-gold transition-colors'

function AudioPlayer({ verseKey, T }: { verseKey: string; T: Translations }) {
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)

  const toggle = () => {
    setFailed(false)
    if (playing) audioRef.current?.pause()
    else audioRef.current?.play().catch(error => setFailed(error.name !== 'AbortError'))
  }

  return (
    <div className="flex items-center gap-2">
      <audio
        ref={audioRef}
        src={getVerseAudioUrl(verseKey)}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <button onClick={toggle} className={action}>
        <span className="w-6 h-6 rounded-full border border-current flex items-center justify-center">
          {playing ? <Pause size={9} /> : <Play size={9} />}
        </span>
        {playing ? T.pause : T.play}
      </button>
      {failed && <span role="status" className="text-xs text-red-300">{T.audioFailed}</span>}
    </div>
  )
}

function CopyButton({ ayah, T }: { ayah: Ayah; T: Translations }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    const translation = ayah.translation && `"${ayah.translation}" (Saheeh International)`
    const source = `${ayah.surah_name} (${ayah.verse_key})`
    try {
      await navigator.clipboard.writeText([ayah.arabic, translation, source].filter(Boolean).join('\n\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // The browser refused. The button then simply does not say "Copied".
    }
  }
  return (
    <button onClick={copy} className={action}>
      {copied ? <Check size={13} /> : <Copy size={13} />}
      {copied ? T.copied : T.copy}
    </button>
  )
}

type Tafsir = 'loading' | 'failed' | string[] | null

function TafsirText({ tafsir, T }: { tafsir: Tafsir; T: Translations }) {
  if (tafsir === 'loading') return <p>{T.loading}</p>
  if (tafsir === 'failed') return <p>{T.errors['no-quran']}</p>
  if (!tafsir) return <p>{T.noTafsir}</p>
  return (
    <div dir="ltr" lang="en" className="space-y-3">
      {tafsir.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
    </div>
  )
}

export default function AyahCard({
  ayah, label, note, saved, onToggleSave, T,
}: {
  ayah: Ayah
  label?: string
  note?: string
  saved: boolean
  onToggleSave: () => void
  T: Translations
}) {
  const [open, setOpen] = useState(false)
  const [tafsir, setTafsir] = useState<Tafsir>('failed')

  const toggleTafsir = async () => {
    setOpen(!open)
    if (open || tafsir !== 'failed') return
    setTafsir('loading')
    try {
      const res = await fetch(`/api/tafsir?key=${ayah.verse_key}`)
      setTafsir(res.ok ? (await res.json()).paragraphs : 'failed')
    } catch {
      setTafsir('failed')
    }
  }

  return (
    <article className="bg-parchment-card border border-gold/20 rounded-2xl p-4 sm:p-6 space-y-5">
      {label && <p className="text-xs text-gold font-semibold">{label}</p>}
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-xs font-bold text-gold" dir="ltr">
          {ayah.surah_name} <span className="font-normal text-ink-muted">{ayah.verse_key}</span>
        </h3>
        <div className="flex items-center gap-4 flex-shrink-0">
          {ayah.arabic && <CopyButton ayah={ayah} T={T} />}
          <button
            onClick={onToggleSave}
            aria-pressed={saved}
            aria-label={`${T.save} ${ayah.verse_key}`}
            className={`p-1 transition-colors ${saved ? 'text-gold' : 'text-ink-muted hover:text-gold'}`}
          >
            {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          </button>
        </div>
      </div>
      {ayah.arabic ? (
        <>
          <p className="font-amiri text-right text-2xl md:text-3xl !leading-[2.1] text-ink" dir="rtl" lang="ar">
            {ayah.arabic}
          </p>
          {ayah.translation ? (
            <p dir="ltr" lang="en" className="text-ink-light text-sm leading-relaxed border-l-2 border-gold/30 pl-4">
              {ayah.translation}
            </p>
          ) : (
            <p className="text-ink-muted text-sm">{T.noTranslation}</p>
          )}
        </>
      ) : (
        <p className="text-ink-muted text-sm">{T.errors['no-quran']}</p>
      )}
      <div className="flex items-center justify-between pt-3 border-t border-gold/10">
        <AudioPlayer verseKey={ayah.verse_key} T={T} />
        <button onClick={toggleTafsir} aria-expanded={open} className={action}>
          {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          {T.tafsir}
        </button>
      </div>
      {open && (
        <div className="text-sm text-ink-light leading-relaxed bg-parchment/40 rounded-xl p-4 border border-gold/10 max-h-96 overflow-y-auto" tabIndex={0}>
          <p className="text-gold text-xs font-semibold mb-2">{T.ibnKathir}</p>
          <TafsirText tafsir={tafsir} T={T} />
        </div>
      )}
      {note && <p className="text-xs text-ink-muted border-t border-gold/10 pt-3">{note}</p>}
    </article>
  )
}
