import { describe, it, expect, beforeEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { TreeSwitcher } from './TreeSwitcher'
import { useTreeStore } from '../store/useTreeStore'

describe('TreeSwitcher', () => {
  beforeEach(() => {
    useTreeStore.setState({
      activeTreeId: 't1',
      trees: [
        {
          id: 't1',
          title: 'Active Tree',
          rootNodeId: 'r1',
          defaultSystemPrompt: '',
          createdAt: 1,
          updatedAt: 1,
        },
      ],
    })
  })

  it('closes the dropdown when Escape is pressed', () => {
    render(<TreeSwitcher />)

    fireEvent.click(screen.getByRole('button', { name: /Active Tree/i }))
    expect(screen.getByText('New tree')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByText('New tree')).not.toBeInTheDocument()
  })

  it('closes on outside pointerdown and focusin, and truncates long tree titles', () => {
    render(
      <div>
        <TreeSwitcher />
        <input aria-label="Search" />
      </div>,
    )

    const trigger = screen.getByRole('button', { name: /Active Tree/i })
    expect(trigger.querySelector('.truncate')).toBeInTheDocument()

    fireEvent.click(trigger)
    expect(screen.getByText('New tree')).toBeInTheDocument()

    fireEvent.pointerDown(document.body)
    expect(screen.queryByText('New tree')).not.toBeInTheDocument()

    fireEvent.click(trigger)
    expect(screen.getByText('New tree')).toBeInTheDocument()

    const search = screen.getByRole('textbox', { name: 'Search' })
    fireEvent.focusIn(search)
    expect(screen.queryByText('New tree')).not.toBeInTheDocument()
  })
})
