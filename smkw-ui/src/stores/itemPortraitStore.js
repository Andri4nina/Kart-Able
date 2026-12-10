import { create } from 'zustand'

// Vignettes 3D des objets (images PNG en data URL), rendues une fois par la scène
// (components3d/Items/ItemPortraitStudio) et affichées dans la case Objet du HUD en course.
export const useItemPortraitStore = create((set) => ({
  portraits: {},
  setPortrait: (itemId, url) => set((state) => (state.portraits[itemId] ? state : { portraits: { ...state.portraits, [itemId]: url } })),
}))
