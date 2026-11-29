import { AnimatePresence, motion } from 'motion/react'
import { characterSwapVariants } from '../../animations/variants'
import { useTranslation } from '../../i18n/useTranslation'

// Pièce présélectionnée (ou confirmée) d'un joueur : nom, et ses bonus et malus en solo
// (« +1 Vitesse ») ; une pièce neutre l'indique.
export function PartPanelInfo({ kind, part, icon: Icon, direction, showStats }) {
  const { t } = useTranslation()
  if (!part) return null
  const effects = Object.entries(part.stats)

  return (
    <>
      <div className="relative h-10 min-w-0 overflow-hidden">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div key={part.id} custom={direction} variants={characterSwapVariants} initial="hidden" animate="visible" exit="exit" className="absolute inset-0 flex items-center gap-3">
            <span className="flex size-10 shrink-0 -skew-x-6 items-center justify-center bg-white/10 text-brand-yellow">
              <Icon aria-hidden="true" className="size-5 skew-x-6" strokeWidth={2.5} />
            </span>
            <p className="truncate font-display text-lg uppercase leading-none">{t(`${kind}.${part.id}.name`)}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      {showStats ? (
        <ul className="flex flex-wrap gap-1.5 text-[11px] font-bold uppercase tracking-wider">
          {effects.length ? null : <li className="bg-white/10 px-2 py-1 text-white/70">{t('garage.neutral')}</li>}
          {effects.map(([key, value]) => (
            <li key={key} className={`px-2 py-1 ${value > 0 ? 'bg-emerald-500/25 text-emerald-200' : 'bg-brand-red/30 text-red-200'}`}>
              {`${value > 0 ? '+' : ''}${value} ${t(`stats.${key}`)}`}
            </li>
          ))}
          {part.offRoad ? <li className="bg-emerald-500/25 px-2 py-1 text-emerald-200">{t('garage.offRoad')}</li> : null}
        </ul>
      ) : null}
    </>
  )
}
