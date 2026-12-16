import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { BuildStamp } from './BuildStamp'

describe('BuildStamp', () => {
  it('renders the build SHA inline without fixed positioning', () => {
    render(<BuildStamp />)
    const stamp = screen.getByTestId('build-stamp')
    expect(stamp).toHaveTextContent(__BUILD_SHA__)
    expect(stamp.className).not.toContain('fixed')
  })
})
