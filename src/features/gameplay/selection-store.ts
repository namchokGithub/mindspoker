import { create } from 'zustand'

interface SelectionState {
  selectedIds: string[]
  /** Does nothing when the card would exceed the limit. */
  toggle: (id: string, limit: number) => void
  clear: () => void
}

/** UI-only selection state. The limit comes from the run configuration. */
export const useSelectionStore = create<SelectionState>()((set) => ({
  selectedIds: [],
  toggle: (id, limit) =>
    set(({ selectedIds }) => ({
      selectedIds: selectedIds.includes(id)
        ? selectedIds.filter((selectedId) => selectedId !== id)
        : selectedIds.length < limit
          ? [...selectedIds, id]
          : selectedIds,
    })),
  clear: () => set({ selectedIds: [] }),
}))
