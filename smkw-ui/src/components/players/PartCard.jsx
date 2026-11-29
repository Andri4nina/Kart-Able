import { memo } from 'react'
import { useTranslation } from '../../i18n/useTranslation'
import { RosterCursors } from '../selection/RosterCursors'

// Carte du roster d'une pièce du garage (pneus, deltaplane) : icône et nom ; la pièce montée
// sur le véhicule s'affiche dans le preview 3D. `kind` : 'tires' | 'gliders' (clé des textes).
export const PartCard = memo(function PartCard({ kind, partId, icon: Icon, cursors }) {
  const { t } = useTranslation()
  const highlighted = cursors.length > 0

  return (
    <div
      id={`roster-${kind}-${partId}`}
      className={
        'relative flex h-full flex-col items-center gap-1.5 bg-brand-ink/90 px-2 pb-2.5 pt-8 text-center text-white transition duration-200 ease-out ' +
        (highlighted ? 'shadow-[5px_5px_0_0_var(--color-brand-yellow)]' : 'shadow-[5px_5px_0_0_rgb(0_0_0/0.35)]')
      }
    >
      <RosterCursors cursors={cursors} />
      <span className="flex size-12 -skew-x-6 items-center justify-center bg-white/10 text-brand-yellow">
        <Icon aria-hidden="true" className="size-7 skew-x-6" strokeWidth={2.25} />
      </span>
      <span className="max-w-full truncate font-display text-sm uppercase leading-none sm:text-base">{t(`${kind}.${partId}.name`)}</span>
    </div>
  )
})
