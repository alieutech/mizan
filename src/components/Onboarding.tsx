import Image from 'next/image'
import type { Translations } from '@/lib/i18n'

export default function Onboarding({ T, onClose }: { T: Translations; onClose: (prompt?: string) => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome"
        onKeyDown={event => event.key === 'Escape' && onClose()}
        className="w-full max-w-md max-h-full overflow-y-auto bg-parchment-card border border-gold/25 rounded-3xl p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-center gap-3">
          <Image src="/images/mizan-logo.png" alt="" width={40} height={40} className="rounded-full" unoptimized />
          <div>
            <h2 id="welcome" className="font-playfair text-lg text-ink">{T.onboardingTitle}</h2>
            <p className="text-xs text-ink-muted">ميزان · The Balance</p>
          </div>
        </div>
        <p className="text-sm text-ink-muted leading-relaxed">{T.onboardingSub}</p>
        <div className="space-y-2">
          <p className="text-xs text-gold font-semibold">{T.tryOne}</p>
          {T.onboardingPrompts.map(prompt => (
            <button
              key={prompt}
              onClick={() => onClose(prompt)}
              className="w-full text-start text-sm text-ink-muted bg-parchment/40 hover:bg-gold/10 hover:text-gold border border-gold/10 hover:border-gold/30 rounded-xl px-4 py-2.5 transition-all"
            >
              {prompt}
            </button>
          ))}
        </div>
        <button
          autoFocus
          onClick={() => onClose()}
          className="w-full bg-gold text-parchment py-3 rounded-full text-sm font-semibold hover:bg-gold-light transition-colors"
        >
          {T.getStarted}
        </button>
      </div>
    </div>
  )
}
