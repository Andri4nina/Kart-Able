import { create } from 'zustand'

// Garage du menu principal ouvert (game/garage.js) : les écrans du véhicule et des pièces
// ramènent alors au menu au lieu de continuer vers une partie.
export const useGarageStore = create((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}))
