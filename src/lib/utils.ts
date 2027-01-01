/** Mishary Alafasy, from the sound files of Quran Foundation. */
export function getVerseAudioUrl(verseKey: string): string {
  const file = verseKey.split(':').map(part => part.padStart(3, '0')).join('')
  return `https://verses.quran.com/Alafasy/mp3/${file}.mp3`
}
