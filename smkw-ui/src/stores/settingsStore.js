import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { FOV, MOTION_MODES, QUALITY_PRESETS } from '../config/gameConfig'
import { DEFAULT_SPEED_CLASS, SPEED_CLASSES } from '../config/raceFeel'

export const PLAYER_NAME_MAX = 24

// Réglages joueur, persistés en localStorage (confort local uniquement).
// Si le stockage est indisponible, zustand continue sans persistance.
export const useSettingsStore = create(
  persist(
    (set) => ({
      // Première visite sur un téléphone ou une tablette : qualité légère.
      quality: window.matchMedia?.('(pointer: coarse)').matches ? 'lite' : 'medium',
      motion: 'system',
      fov: FOV.default,
      // Cylindrée des courses (config/raceFeel.js).
      speedClass: DEFAULT_SPEED_CLASS,
      // Nom du joueur affiché aux autres en réseau ('' : nom de la machine).
      playerName: '',

      setQuality: (quality) => {
        if (quality in QUALITY_PRESETS) set({ quality })
      },
      setMotion: (motion) => {
        if (MOTION_MODES.includes(motion)) set({ motion })
      },
      setSpeedClass: (speedClass) => {
        if (speedClass in SPEED_CLASSES) set({ speedClass })
      },
      setPlayerName: (name) => set({ playerName: String(name ?? '').replace(/\s+/g, ' ').trim().slice(0, PLAYER_NAME_MAX) }),
      setFov: (fov) => set({ fov: Math.min(FOV.max, Math.max(FOV.min, Math.round(fov))) }),
    }),
    {
      name: 'smkw-settings',
      version: 1,
      partialize: ({ quality, motion, fov, speedClass, playerName }) => ({ quality, motion, fov, speedClass, playerName }),
    },
  ),
)
