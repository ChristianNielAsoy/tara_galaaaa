import { describe, it, expect } from 'vitest'
import { directionsLink } from '../maps/directionsLink'

const FROM = { lat: 14.5995, lng: 120.9842 } // Manila
const TO = { lat: 10.3157, lng: 123.8854 } // Cebu

describe('directionsLink', () => {
  it('builds Google Maps driving URL', () => {
    expect(directionsLink('google', FROM, TO, 'driving')).toBe(
      'https://www.google.com/maps/dir/?api=1&origin=14.5995,120.9842&destination=10.3157,123.8854&travelmode=driving'
    )
  })

  it('builds Google Maps walking URL', () => {
    expect(directionsLink('google', FROM, TO, 'walking')).toBe(
      'https://www.google.com/maps/dir/?api=1&origin=14.5995,120.9842&destination=10.3157,123.8854&travelmode=walking'
    )
  })

  it('builds Google Maps transit URL', () => {
    expect(directionsLink('google', FROM, TO, 'transit')).toBe(
      'https://www.google.com/maps/dir/?api=1&origin=14.5995,120.9842&destination=10.3157,123.8854&travelmode=transit'
    )
  })

  it('builds Google Maps cycling URL (bicycling)', () => {
    expect(directionsLink('google', FROM, TO, 'cycling')).toBe(
      'https://www.google.com/maps/dir/?api=1&origin=14.5995,120.9842&destination=10.3157,123.8854&travelmode=bicycling'
    )
  })

  it('builds Waze URL (destination only, navigate=yes)', () => {
    expect(directionsLink('waze', FROM, TO)).toBe(
      'https://waze.com/ul?ll=10.3157,123.8854&navigate=yes'
    )
  })

  it('Waze ignores the travel mode (Waze is always driving)', () => {
    const walking = directionsLink('waze', FROM, TO, 'walking')
    const transit = directionsLink('waze', FROM, TO, 'transit')
    expect(walking).toBe(transit)
  })

  it('falls back to Google Maps driving for Grab', () => {
    expect(directionsLink('grab', FROM, TO, 'walking')).toContain(
      'travelmode=driving'
    )
  })

  it('rounds coordinates to ~6 decimals', () => {
    const url = directionsLink(
      'google',
      { lat: 14.599512345678, lng: 120.984212345678 },
      TO
    )
    expect(url).toContain('origin=14.599512,120.984212')
  })
})
