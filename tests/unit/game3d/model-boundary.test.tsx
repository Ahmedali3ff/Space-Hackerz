import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import React from 'react'
import { ModelBoundary } from '@/game3d/components/NasaAstronaut'

function Boom(): JSX.Element { throw new Error('load failed') }

describe('ModelBoundary', () => {
  it('shows the procedural fallback when the model fails to load', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    render(<ModelBoundary fallback={<span>fallback</span>}><Boom /></ModelBoundary>)
    expect(screen.getByText('fallback')).toBeTruthy()
    spy.mockRestore()
  })
  it('renders children when nothing fails', () => {
    render(<ModelBoundary fallback={<span>fallback</span>}><span>ok</span></ModelBoundary>)
    expect(screen.getByText('ok')).toBeTruthy()
  })
})
