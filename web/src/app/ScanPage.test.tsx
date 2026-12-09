import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as api from './api'
import * as AuthContextModule from './AuthContext'
import { ScanPage } from './ScanPage'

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

const noneFound =
  'No allergens found in the text that was read. Check that your photos show the whole list.'

function renderPage() {
  return render(
    <MemoryRouter>
      <ScanPage />
    </MemoryRouter>,
  )
}

function makeImage(name = 'label.jpg') {
  return new File(['fake image bytes'], name, { type: 'image/jpeg' })
}

describe('ScanPage', () => {
  it('offers the camera and no scan button until a photo is selected', () => {
    renderPage()

    expect(screen.getByLabelText('Take a photo')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Scan' })).not.toBeInTheDocument()
  })

  it('submits the selected photos and shows the result', async () => {
    const scanSpy = vi.spyOn(api, 'submitScan').mockResolvedValue({
      allergens: [{ id: 1, name: 'Limonene', in_my_list: true }],
      status: 'ok',
      images_processed: 1,
      images_failed: 0,
      images_unreadable: 0,
      extracted_text: ['Aqua, Limonene'],
    })
    const user = userEvent.setup()

    renderPage()
    await user.upload(screen.getByLabelText('Choose from library'), makeImage())
    await user.click(screen.getByRole('button', { name: 'Scan' }))

    expect(scanSpy).toHaveBeenCalledWith('test-token', [
      expect.objectContaining({ name: 'label.jpg' }),
    ])
    expect(await screen.findByText('Limonene')).toBeInTheDocument()
  })

  it('shows an error when the scan fails', async () => {
    vi.spyOn(api, 'submitScan').mockRejectedValue(new api.ApiError('boom'))
    const user = userEvent.setup()

    renderPage()
    await user.upload(screen.getByLabelText('Choose from library'), makeImage())
    await user.click(screen.getByRole('button', { name: 'Scan' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not process the submitted photos. Try again.',
    )
  })

  it('shows a message when no allergens are found', async () => {
    vi.spyOn(api, 'submitScan').mockResolvedValue({
      allergens: [],
      status: 'ok',
      images_processed: 1,
      images_failed: 0,
      images_unreadable: 0,
      extracted_text: ['Aqua, Glycerin'],
    })
    const user = userEvent.setup()

    renderPage()
    await user.upload(screen.getByLabelText('Choose from library'), makeImage())
    await user.click(screen.getByRole('button', { name: 'Scan' }))

    expect(await screen.findByText(noneFound)).toBeInTheDocument()
  })

  it('lets a selected photo be removed before submitting', async () => {
    const user = userEvent.setup()

    renderPage()
    await user.upload(screen.getByLabelText('Choose from library'), makeImage())
    expect(screen.getByRole('button', { name: 'Scan' })).toBeEnabled()

    await user.click(screen.getByRole('button', { name: 'Remove label.jpg' }))

    expect(screen.queryByRole('button', { name: 'Scan' })).not.toBeInTheDocument()
    expect(screen.getByLabelText('Take a photo')).toBeInTheDocument()
  })

  it('offers a dedicated single-shot camera input, without multiple set', () => {
    renderPage()

    const cameraInput = screen.getByLabelText('Take a photo')
    expect(cameraInput).toHaveAttribute('capture', 'environment')
    expect(cameraInput).not.toHaveAttribute('multiple')
  })

  it('adds a photo taken with the camera to the selection', async () => {
    const user = userEvent.setup()

    renderPage()
    await user.upload(screen.getByLabelText('Take a photo'), makeImage('camera-shot.jpg'))

    expect(screen.getByRole('button', { name: 'Remove camera-shot.jpg' })).toBeInTheDocument()
  })

  it('adds newly chosen photos to the ones already selected', async () => {
    const user = userEvent.setup()

    renderPage()
    await user.upload(screen.getByLabelText('Choose from library'), makeImage('one.jpg'))
    await user.upload(screen.getByLabelText('Choose from library'), makeImage('two.jpg'))

    expect(screen.getByRole('button', { name: 'Remove one.jpg' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Remove two.jpg' })).toBeInTheDocument()
  })

  it('resets the form when starting a new scan', async () => {
    vi.spyOn(api, 'submitScan').mockResolvedValue({
      allergens: [],
      status: 'ok',
      images_processed: 1,
      images_failed: 0,
      images_unreadable: 0,
      extracted_text: ['Aqua, Glycerin'],
    })
    const user = userEvent.setup()

    renderPage()
    await user.upload(screen.getByLabelText('Choose from library'), makeImage())
    await user.click(screen.getByRole('button', { name: 'Scan' }))
    await screen.findByText(noneFound)

    await user.click(screen.getByRole('button', { name: 'New scan' }))

    expect(screen.queryByText(noneFound)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Remove label.jpg' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Scan' })).not.toBeInTheDocument()
  })

  it('shows the extracted OCR text for debugging', async () => {
    vi.spyOn(api, 'submitScan').mockResolvedValue({
      allergens: [],
      status: 'ok',
      images_processed: 1,
      images_failed: 0,
      images_unreadable: 0,
      extracted_text: ['Aqua, Glycerin'],
    })
    const user = userEvent.setup()

    renderPage()
    await user.upload(screen.getByLabelText('Choose from library'), makeImage())
    await user.click(screen.getByRole('button', { name: 'Scan' }))

    expect(await screen.findByText('Extracted text (debug)')).toBeInTheDocument()
    expect(screen.getByText(/Aqua, Glycerin/)).toBeInTheDocument()
  })

  async function scanReturning(result: Partial<api.ScanResult>) {
    vi.spyOn(api, 'submitScan').mockResolvedValue({
      status: 'ok',
      allergens: [],
      images_processed: 1,
      images_failed: 0,
      images_unreadable: 0,
      extracted_text: [''],
      ...result,
    })
    const user = userEvent.setup()

    renderPage()
    await user.upload(screen.getByLabelText('Choose from library'), makeImage())
    await user.click(screen.getByRole('button', { name: 'Scan' }))
    await screen.findByText('Result')
  }

  it('warns about an unreadable photo instead of saying no allergens were found', async () => {
    await scanReturning({ status: 'unreadable', images_unreadable: 1 })

    expect(screen.getByRole('alert')).toHaveTextContent('could not be read reliably')
    expect(screen.getByText('Read 0 of 1 photo(s).')).toBeInTheDocument()
    expect(screen.queryByText(noneFound)).not.toBeInTheDocument()
  })

  it('warns when the ingredient list was not found', async () => {
    await scanReturning({ status: 'no_ingredient_list' })

    expect(screen.getByRole('alert')).toHaveTextContent('ingredient list was not found')
    expect(screen.queryByText(noneFound)).not.toBeInTheDocument()
  })

  it('still shows matched allergens when the read was poor', async () => {
    await scanReturning({
      status: 'unreadable',
      images_unreadable: 1,
      allergens: [{ id: 1, name: 'Limonene', in_my_list: true }],
    })

    expect(screen.getByText('Limonene')).toBeInTheDocument()
    expect(screen.getAllByRole('alert')).toHaveLength(2)
  })

  it('warns that the result may be incomplete when one of the photos was unreadable', async () => {
    await scanReturning({ images_processed: 2, images_unreadable: 1 })

    expect(screen.getByRole('alert')).toHaveTextContent('may be incomplete')
  })

  it('starts with the photos handed over from a camera button', () => {
    render(
      <MemoryRouter
        initialEntries={[{ pathname: '/scan', state: { photos: [makeImage('from-camera.jpg')] } }]}
      >
        <ScanPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: 'Remove from-camera.jpg' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Scan' })).toBeEnabled()
  })

  it('summarizes the allergens from my list and shows them first', async () => {
    await scanReturning({
      allergens: [
        { id: 1, name: 'Limonene', in_my_list: false },
        { id: 2, name: 'Methylisothiazolinone', in_my_list: true },
        { id: 3, name: 'Benzisothiazolinone', in_my_list: true },
      ],
    })

    expect(screen.getByRole('alert')).toHaveTextContent('2 allergens from your list')
    const list = screen.getByText('Limonene').closest('ul')!
    const names = within(list)
      .getAllByRole('listitem')
      .map((item) => item.firstChild?.textContent)
    expect(names).toEqual(['Benzisothiazolinone', 'Methylisothiazolinone', 'Limonene'])
  })

  it('says when allergens were found but none is on my list', async () => {
    await scanReturning({ allergens: [{ id: 1, name: 'Limonene', in_my_list: false }] })

    expect(screen.getByRole('status')).toHaveTextContent('None from your list')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByText('Not on your list')).toBeInTheDocument()
  })

  it('titles the message when nothing was found in the text that was read', async () => {
    await scanReturning({})

    expect(screen.getByRole('status')).toHaveTextContent('Nothing found in the text that was read')
  })
})
