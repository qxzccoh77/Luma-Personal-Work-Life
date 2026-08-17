import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppProvider } from '../src/app/AppContext'
import { HomePage } from '../src/features/HomePage'

describe('Home page', () => {
  it('renders the daily overview and memos', () => {
    render(<MemoryRouter><AppProvider><HomePage /></AppProvider></MemoryRouter>)
    expect(screen.getByRole('heading',{name:'Home'})).toBeInTheDocument()
    expect(screen.getByRole('heading',{name:'Quick memos'})).toBeInTheDocument()
  })
})

