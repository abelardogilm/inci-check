import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HomePage } from './HomePage'
import * as api from './api'
import * as AuthContextModule from './AuthContext'

vi.mock('./AuthContext', async () => {
  const actual = await vi.importActual<typeof AuthContextModule>('./AuthContext')
  return { ...actual, useAuth: vi.fn() }
})

beforeEach(() => {
  vi.mocked(AuthContextModule.useAuth).mockReturnValue({
    token: 'test-token',
    signUp: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
  })
})

describe('HomePage', () => {
  it("shows the logged-in user's email, fetched on mount", async () => {
    vi.spyOn(api, 'getProfile').mockResolvedValue({
      id: 1,
      email: 'someone@example.com',
      last_login_at: null,
      created_at: '2026-01-01T00:00:00Z',
    })

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('someone@example.com')).toBeInTheDocument()
  })

  it('sends photos chosen from the library to the scan page', async () => {
    vi.spyOn(api, 'getProfile').mockResolvedValue({
      id: 1,
      email: 'someone@example.com',
      last_login_at: null,
      created_at: '2026-01-01T00:00:00Z',
    })
    function ScanProbe() {
      const photos = (useLocation().state as { photos: File[] }).photos
      return <p>{photos.length} photos received</p>
    }
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/home']}>
        <Routes>
          <Route path="/home" element={<HomePage />} />
          <Route path="/scan" element={<ScanProbe />} />
        </Routes>
      </MemoryRouter>,
    )
    const photos = [
      new File(['a'], 'a.jpg', { type: 'image/jpeg' }),
      new File(['b'], 'b.jpg', { type: 'image/jpeg' }),
    ]
    await user.upload(screen.getByLabelText('Choose from library'), photos)

    expect(screen.getByText('2 photos received')).toBeInTheDocument()
  })

  it('offers a camera button that opens the camera directly', () => {
    vi.spyOn(api, 'getProfile').mockResolvedValue({
      id: 1,
      email: 'someone@example.com',
      last_login_at: null,
      created_at: '2026-01-01T00:00:00Z',
    })

    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )

    expect(screen.getByLabelText('Take a photo')).toHaveAttribute('capture', 'environment')
  })
})
