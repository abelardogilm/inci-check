import { describe, expect, it } from 'vitest'
import html from '../index.html?raw'

describe('index.html', () => {
  // Production sits behind HTTP basic auth, and browsers fetch the manifest
  // without credentials unless told otherwise (ADR 12).
  it('requests the web app manifest with credentials', () => {
    const page = new DOMParser().parseFromString(html, 'text/html')
    const manifest = page.querySelector('link[rel="manifest"]')

    expect(manifest?.getAttribute('crossorigin')).toBe('use-credentials')
  })
})
