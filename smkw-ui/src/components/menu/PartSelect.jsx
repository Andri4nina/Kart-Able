import { CircleDot, Wind } from 'lucide-react'
import { getGlider, getTire, GLIDER_IDS, TIRE_IDS } from '../../config/kartParts'
import { continueFromGliderSelect, continueFromTireSelect, handleGliderInput, handleTireInput } from '../../game/partSelect'
import { useTranslation } from '../../i18n/useTranslation'
import { useLocalPlayersStore } from '../../stores/localPlayersStore'
import { useGliderSelectionStore, useTireSelectionStore } from '../../stores/partSelectionStores'
import { PartCard } from '../players/PartCard'
import { PartPanelInfo } from '../players/PartPanelInfo'
import { SelectionRoster } from '../selection/SelectionRoster'
import { SelectionScreen } from '../selection/SelectionScreen'

// Garage (après le véhicule) : un écran par pièce, sur le système de sélection générique.
// Chaque pièce se voit montée sur le véhicule du joueur dans le preview 3D.
const KINDS = {
  tires: { step: 'tires', icon: CircleDot, ids: TIRE_IDS, get: getTire, useStore: useTireSelectionStore, onInput: handleTireInput, onContinue: continueFromTireSelect },
  gliders: { step: 'gliders', icon: Wind, ids: GLIDER_IDS, get: getGlider, useStore: useGliderSelectionStore, onInput: handleGliderInput, onContinue: continueFromGliderSelect },
}

// Fonctions stables (niveau module) : les panneaux mémoïsés ne se re-rendent pas pour rien.
const RENDERERS = Object.fromEntries(
  Object.entries(KINDS).map(([kind, config]) => [
    kind,
    {
      nameKey: (id) => `${kind}.${id}.name`,
      solo: (id, selection) => <PartPanelInfo kind={kind} part={config.get(id)} icon={config.icon} direction={selection.lastMove} showStats />,
      multi: (id, selection) => <PartPanelInfo kind={kind} part={config.get(id)} icon={config.icon} direction={selection.lastMove} showStats={false} />,
      card: ({ itemId, cursors }) => <PartCard kind={kind} partId={itemId} icon={config.icon} cursors={cursors} />,
    },
  ]),
)

function PartSelect({ kind }) {
  const { t } = useTranslation()
  const solo = useLocalPlayersStore((state) => state.slots.length === 1)
  const config = KINDS[kind]
  const render = RENDERERS[kind]

  return (
    <SelectionScreen
      step={config.step}
      title={t(`garage.${kind}.title`)}
      subtitle={t(`garage.${kind}.subtitle`)}
      useStore={config.useStore}
      unique={false}
      onInput={config.onInput}
      onContinue={config.onContinue}
      continueId={`${kind}-continue-btn`}
      getNameKey={render.nameKey}
      renderInfo={solo ? render.solo : render.multi}
      roster={(slots) => (
        <SelectionRoster
          itemIds={config.ids}
          slots={slots}
          useStore={config.useStore}
          unique={false}
          label={t(`garage.${kind}.roster`)}
          className="grid-cols-2 sm:grid-cols-4"
          renderCard={render.card}
        />
      )}
    />
  )
}

export const TireSelect = () => <PartSelect kind="tires" />
export const GliderSelect = () => <PartSelect kind="gliders" />
