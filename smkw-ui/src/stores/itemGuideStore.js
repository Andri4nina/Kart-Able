import { create } from 'zustand'
import { ITEM_IDS } from '../config/items'

// Guide des objets : objet présenté en 3D sur le podium (components3d/Items/ItemShowcase.jsx),
// choisi dans la liste (components/menu/ItemGuide.jsx).
export const useItemGuideStore = create((set) => ({
  itemId: ITEM_IDS[0],
  setItem: (itemId) => set(ITEM_IDS.includes(itemId) ? { itemId } : {}),
}))
