/** Always as received from Quran Foundation, never written by AI. */
export interface Ayah {
  verse_key: string
  surah_name: string
  arabic: string
  /** Null when it could not be had. The page then says so. */
  translation: string | null
}

export interface MatchResponse {
  themes: string[]
  /** The person may be in danger, so the page asks them to reach someone. */
  urgent: boolean
  ayahs: Ayah[]
}

export interface SavedVerse extends Ayah {
  situation: string
  saved_at: string
  /** Missing on those saved while the translation was still written by AI. */
  source?: 'quran-foundation'
}

export interface QuranChapter {
  id: number
  name_simple: string
  name_arabic: string
  verses_count: number
  revelation_place: string
}
