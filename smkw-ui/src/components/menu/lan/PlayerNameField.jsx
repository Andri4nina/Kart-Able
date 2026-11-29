import { UserRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from '../../../i18n/useTranslation'
import { sendHello } from '../../../net/lanSession'
import { useNetStore } from '../../../stores/netStore'
import { PLAYER_NAME_MAX, useSettingsStore } from '../../../stores/settingsStore'

// Nom du joueur, vu par les autres en réseau (salons, lobby, classement). Gardé d'une partie à
// l'autre ; validé en quittant le champ ou par Entrée, puis renvoyé au serveur si on est connecté.
export function PlayerNameField({ className = '' }) {
  const { t } = useTranslation()
  const saved = useSettingsStore((state) => state.playerName)
  const [draft, setDraft] = useState(saved)

  const commit = () => {
    useSettingsStore.getState().setPlayerName(draft)
    setDraft(useSettingsStore.getState().playerName)
    if (useNetStore.getState().status === 'connected') sendHello()
  }

  return (
    <label className={`flex flex-col gap-1.5 bg-brand-ink/90 p-4 text-white shadow-[6px_6px_0_0_rgb(0_0_0/0.35)] ${className}`}>
      <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/60">
        <UserRound aria-hidden="true" className="size-4" strokeWidth={2.5} />
        {t('playerName.label')}
      </span>
      <input
        id="player-name-input"
        type="text"
        value={draft}
        maxLength={PLAYER_NAME_MAX}
        placeholder={t('playerName.placeholder')}
        autoComplete="nickname"
        onChange={(event) => setDraft(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        className="w-full border-0 bg-white/10 px-3 py-2 font-display text-lg uppercase text-white placeholder:text-white/35 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-yellow"
      />
    </label>
  )
}
