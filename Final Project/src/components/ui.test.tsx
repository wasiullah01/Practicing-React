import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatusBadge } from './ui'

describe('StatusBadge', () => {
  it('communicates employee status as text', () => {
    render(<StatusBadge status="On leave" />)
    expect(screen.getByText('On leave')).toBeInTheDocument()
  })
})
