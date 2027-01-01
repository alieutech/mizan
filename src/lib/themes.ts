/**
 * The only ayahs Mizan suggests, grouped by subject.
 *
 * This is a DRAFT: no scholar has checked it yet, and the site says so under every result
 * (`listNote` in i18n.ts). Change that note only when a named scholar has approved the list.
 * The text of the ayahs is never stored here. It always comes from Quran Foundation.
 */
export const THEMES = [
  { id: 'hardship', en: 'Hardship', ar: 'الشدة والضيق', ayahs: ['94:5', '94:6', '2:286', '65:3'] },
  { id: 'worry', en: 'Worry and fear', ar: 'القلق والخوف', ayahs: ['13:28', '9:51', '3:173', '65:3'] },
  { id: 'grief', en: 'Grief and loss', ar: 'الحزن والفقد', ayahs: ['2:155', '2:156', '2:157', '12:86'] },
  { id: 'loneliness', en: 'Loneliness', ar: 'الوحدة', ayahs: ['2:186', '50:16', '57:4', '93:3'] },
  { id: 'hopelessness', en: 'Losing hope', ar: 'اليأس', ayahs: ['39:53', '12:87', '94:5', '94:6'] },
  { id: 'guilt', en: 'Guilt and repentance', ar: 'الذنب والتوبة', ayahs: ['39:53', '4:110', '3:135', '25:70'] },
  { id: 'anger', en: 'Anger', ar: 'الغضب', ayahs: ['3:134', '42:37', '41:34', '7:200'] },
  { id: 'forgiving', en: 'Forgiving others', ar: 'العفو عن الناس', ayahs: ['24:22', '42:40', '42:43', '7:199'] },
  { id: 'injustice', en: 'Being wronged', ar: 'الظلم', ayahs: ['14:42', '42:41', '16:126', '5:8'] },
  { id: 'gratitude', en: 'Gratitude', ar: 'الشكر', ayahs: ['14:7', '2:152', '16:18', '31:12'] },
  { id: 'patience', en: 'Patience', ar: 'الصبر', ayahs: ['2:153', '39:10', '3:200', '16:127'] },
  { id: 'illness', en: 'Illness', ar: 'المرض', ayahs: ['26:80', '21:83', '21:84', '6:17'] },
  { id: 'provision', en: 'Money and work', ar: 'الرزق والعمل', ayahs: ['11:6', '29:60', '51:22', '28:24'] },
  { id: 'decisions', en: 'A hard decision', ar: 'قرار صعب', ayahs: ['3:159', '18:10', '42:38', '3:8'] },
  { id: 'marriage', en: 'Marriage', ar: 'الزواج', ayahs: ['30:21', '25:74'] },
  { id: 'parents', en: 'Parents', ar: 'الوالدان', ayahs: ['17:23', '17:24', '31:14', '46:15'] },
  { id: 'children', en: 'Raising children', ar: 'تربية الأبناء', ayahs: ['25:74', '31:17', '14:40', '66:6'] },
  { id: 'envy', en: 'Envy and comparing', ar: 'الحسد والمقارنة', ayahs: ['4:32', '20:131', '59:10'] },
  { id: 'pride', en: 'Pride', ar: 'الكبر', ayahs: ['31:18', '17:37', '25:63', '28:83'] },
  { id: 'faith', en: 'Weak faith or prayer', ar: 'ضعف الإيمان والصلاة', ayahs: ['57:16', '29:45', '20:14', '3:8'] },
  { id: 'temptation', en: 'Temptation', ar: 'الشهوات والوسوسة', ayahs: ['7:200', '7:201', '79:40', '79:41'] },
  { id: 'learning', en: 'Study and exams', ar: 'العلم والامتحانات', ayahs: ['20:114', '20:25', '20:26', '58:11'] },
  { id: 'dua', en: 'Waiting for an answer to dua', ar: 'انتظار إجابة الدعاء', ayahs: ['40:60', '2:186', '19:4', '21:89', '21:90'] },
  { id: 'death', en: 'Death', ar: 'الموت', ayahs: ['3:185', '29:57', '62:8'] },
  { id: 'conflict', en: 'Conflict and gossip', ar: 'الخلاف والغيبة', ayahs: ['49:10', '49:11', '49:12', '41:34'] },
] as const

export type Theme = (typeof THEMES)[number]
export type ThemeId = Theme['id']

export const THEME_IDS = THEMES.map(theme => theme.id)

export const findTheme = (id: string): Theme | undefined => THEMES.find(theme => theme.id === id)

const MAX_AYAHS = 6

/** The ayahs of the subjects, each once, in the order of the list. */
export const ayahsOf = (themes: Theme[]): string[] =>
  Array.from(new Set<string>(themes.flatMap(theme => [...theme.ayahs]))).slice(0, MAX_AYAHS)
