import { create } from 'zustand'

interface SelectionState {
  selectedIds: string[]
  toggle: (id: string) => void
  clear: () => void
}

/** UI-only selection state. It does not enforce any game rules. */
export const useSelectionStore = create<SelectionState>()((set) => ({
  selectedIds: [],
  toggle: (id) =>
    set(({ selectedIds }) => ({
      selectedIds: selectedIds.includes(id)
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : [...selectedIds, id],
    })),
  clear: () => set({ selectedIds: [] }),
}))
