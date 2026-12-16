import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Canvas } from './Canvas'

vi.mock('@xyflow/react', () => ({
  ReactFlow: ({ children }: { children?: ReactNode }) => (
    <div data-testid="rf-canvas">{children}</div>
  ),
  Background: () => <div data-testid="rf-background" />,
  BackgroundVariant: { Dots: 'dots' },
  Controls: () => <div data-testid="rf-controls" />,
  MiniMap: () => <div data-testid="rf-minimap" />,
  useReactFlow: () => ({ fitView: vi.fn(), setViewport: vi.fn(), setCenter: vi.fn(), getZoom: () => 1 }),
  useNodesInitialized: () => true,
  useOnSelectionChange: () => {},
  useStore: (selector: (s: { transform: [number, number, number] }) => unknown) =>
    selector({ transform: [0, 0, 1] }),
  Handle: () => null,
  Position: { Top: 'top', Bottom: 'bottom' },
}))

describe('Canvas', () => {
  it('renders dark Controls and MiniMap on the Map canvas', () => {
    render(<Canvas />)
    expect(screen.getByTestId('rf-controls')).toBeInTheDocument()
    expect(screen.getByTestId('rf-minimap')).toBeInTheDocument()
  })
})
