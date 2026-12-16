import { create } from 'zustand'

export type Stage = 'map' | 'thread' | 'compare' | 'report'
export type SidebarTab = 'outline' | 'graph'

interface StageState {
  stage: Stage
  sidebarOpen: boolean
  sidebarTab: SidebarTab
  setStage: (stage: Stage) => void
  setSidebarOpen: (open: boolean) => void
  toggleSidebar: () => void
  setSidebarTab: (tab: SidebarTab) => void
}

export const useStageStore = create<StageState>((set) => ({
  stage: 'map',
  sidebarOpen: true,
  sidebarTab: 'outline',
  setStage: (stage) => set({ stage }),
  setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarTab: (sidebarTab) => set({ sidebarTab }),
}))
