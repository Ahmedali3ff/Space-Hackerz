// The main-menu progress strip shows real progress and links to the right screens.
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { HomeProgressStrip } from '@/features/main-menu/HomeProgressStrip'

describe('HomeProgressStrip', () => {
  it('shows the rank, campaign progress and a link to Astro-AI', () => {
    render(<MemoryRouter><HomeProgressStrip /></MemoryRouter>)
    expect(screen.getByLabelText('Your progress')).toBeInTheDocument()
    expect(screen.getByText(/Rank \d+\/20:/)).toBeInTheDocument()
    expect(screen.getByText(/missions · /)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Astro-AI centre' })).toBeInTheDocument()
  })
})
