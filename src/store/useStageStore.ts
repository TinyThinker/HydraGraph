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

export const useStageStore = create<StageState>(() => ({
  stage: 'map',
  sidebarOpen: true,
  sidebarTab: 'outline',
  setStage: () => {
    throw new Error('not implemented')
  },
  setSidebarOpen: () => {
    throw new Error('not implemented')
  },
  toggleSidebar: () => {
    throw new Error('not implemented')
  },
  setSidebarTab: () => {
    throw new Error('not implemented')
  },
}))
