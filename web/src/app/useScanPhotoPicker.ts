import type { ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'

/** Handler for a file input that sends the chosen photos to the scan page. */
export function useScanPhotoPicker() {
  const navigate = useNavigate()

  return (event: ChangeEvent<HTMLInputElement>) => {
    const photos = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (photos.length > 0) navigate('/scan', { state: { photos } })
  }
}
