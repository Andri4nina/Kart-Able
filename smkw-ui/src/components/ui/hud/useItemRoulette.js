import { useEffect, useState } from 'react'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { ROULETTE_ORDER } from './itemIcons'

// Roulette à suspense d'un tirage d'objet : les icônes défilent vite puis ralentissent jusqu'à
// la fin du tirage (`rollTime` s, publié par la course), dans un ordre au hasard, sans répéter
// deux fois la même. Renvoie { id, step } (step change à chaque cran : animation du cran).
// En mouvement réduit : les objets défilent quand même (c'est l'information du tirage), mais à
// un rythme calme et sans glissement (ItemSlot n'anime pas le cran).
const FAST_MS = 45
const SLOW_MS = 330
const CALM_MS = 220

export function useItemRoulette(rolling, rollTime) {
  const reducedMotion = useReducedMotion()
  const [state, setState] = useState({ id: ROULETTE_ORDER[0], step: 0 })

  useEffect(() => {
    if (!rolling) return undefined
    const start = performance.now()
    const total = Math.max(0.3, rollTime ?? 1.3) * 1000
    let timer = null
    const tick = () => {
      setState((previous) => {
        const others = ROULETTE_ORDER.filter((id) => id !== previous.id)
        return { id: others[Math.floor(Math.random() * others.length)], step: previous.step + 1 }
      })
      const progress = Math.min(1, (performance.now() - start) / total)
      timer = setTimeout(tick, reducedMotion ? CALM_MS : FAST_MS + (SLOW_MS - FAST_MS) * progress ** 2.2)
    }
    tick()
    return () => clearTimeout(timer)
  }, [rolling, rollTime, reducedMotion])

  return state
}
