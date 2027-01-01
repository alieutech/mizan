# Mizan · ميزان

Write what you are going through, or choose a subject, and read ayahs of the Quran about it, with a
translation, tafsir and recitation. In English and Arabic.

Built for the Quran Foundation Hackathon 2026 · [mizan-psi.vercel.app](https://mizan-psi.vercel.app)

## How it works

1. **The list.** `src/lib/themes.ts` holds 25 subjects, each with the keys of its ayahs (such as `94:5`).
   These are the only ayahs Mizan suggests.
2. **The subject.** People choose a subject from the list, which uses no AI. Or they write in their own words,
   and Claude (`claude-haiku-5-5`) answers with one or two names from the list. It can answer nothing else, so it
   never writes an ayah, a translation or an explanation.
3. **The text.** Arabic, translation (Saheeh International) and tafsir (Ibn Kathir, abridged) come from Quran
   Foundation each time. If something cannot be loaded, the page says so. Nothing is filled in.

**The list is a draft that no scholar has checked yet**, and the site says so under every result. When a scholar
has approved it, change `listNote` in `src/lib/i18n.ts` and section 2 of the terms.

Also in Mizan: an ayah for each day, reading by surah, search, and saving ayahs on your device.

## Run it

Needs Node.js 24.

```bash
npm install
cp .env.local.example .env.local   # then fill it in
npm run dev
```

`npm test` runs the tests, `npm run typecheck` checks the types, `npm run build` builds the site.

## Routes

| Route | Answer |
|---|---|
| `GET /api/verses?theme=grief` | The ayahs of a subject, without AI |
| `POST /api/verses` with `{ "situation": "…" }` | The subject of a text of at most 600 characters, and its ayahs |
| `GET /api/ayah?key=2:255` | One ayah |
| `GET /api/tafsir?key=2:255` | Its whole tafsir, in paragraphs |
| `GET /api/verse-of-day` | The ayah of the day |
| `GET /api/chapters`, `GET /api/chapters/2` | The surahs, and the ayahs of one |
| `GET /api/search?q=mercy` | Ayahs that hold the words |

`POST /api/verses` allows ten searches in ten minutes for each address. Each server counts for itself, so also set
a monthly spending limit in the Claude Console.

## License

MIT
