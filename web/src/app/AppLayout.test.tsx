import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AppLayout } from './AppLayout'
import * as AuthContextModule from './AuthContext'

vi.mock('./AuthContext', async () => {
  const actual = await vi.importActual<typeof AuthContextModule>('./AuthContext')
  return { ...actual, useAuth: vi.fn() }
})

describe('AppLayout', () => {
  it('links to home and my allergens', () => {
    vi.mocked(AuthContextModule.useAuth).mockReturnValue({
      token: 'test-token',
      signUp: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
    })

    render(
      <MemoryRouter>
        <AppLayout>
          <p>content</p>
        </AppLayout>
      </MemoryRouter>,
    )

    for (const link of screen.getAllByRole('link', { name: 'My allergens' })) {
      expect(link).toHaveAttribute('href', '/allergens')
    }
  })

  it('calls logout when the button is clicked', async () => {
    const logout = vi.fn()
    vi.mocked(AuthContextModule.useAuth).mockReturnValue({
      token: 'test-token',
      signUp: vi.fn(),
      login: vi.fn(),
      logout,
    })
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <AppLayout>
          <p>content</p>
        </AppLayout>
      </MemoryRouter>,
    )
    await user.click(screen.getByText('Log out'))

    expect(logout).toHaveBeenCalled()
  })

  it('opens the scan page with the photo taken from the camera button', async () => {
    vi.mocked(AuthContextModule.useAuth).mockReturnValue({
      token: 'test-token',
      signUp: vi.fn(),
      login: vi.fn(),
      logout: vi.fn(),
    })
    function ScanProbe() {
      const photos = (useLocation().state as { photos: File[] }).photos
      return <p>scan page with {photos.map((photo) => photo.name).join(', ')}</p>
    }
    const user = userEvent.setup()

    render(
      <MemoryRouter initialEntries={['/allergens']}>
        <Routes>
          <Route
            path="/allergens"
            element={
              <AppLayout>
                <p>content</p>
              </AppLayout>
            }
          />
          <Route path="/scan" element={<ScanProbe />} />
        </Routes>
      </MemoryRouter>,
    )
    const camera = screen.getByLabelText('Scan a label')
    expect(camera).toHaveAttribute('capture', 'environment')
    await user.upload(camera, new File(['x'], 'label.jpg', { type: 'image/jpeg' }))

    expect(screen.getByText('scan page with label.jpg')).toBeInTheDocument()
  })
})
