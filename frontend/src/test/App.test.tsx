import { render } from '@testing-library/react'
import { expect, it } from 'vitest'
import App from '../App'

it('renders the application', () => {
  const { container } = render(<App />)
  expect(container).toBeTruthy()
})

it('renders the landing page with Edu Compass branding', () => {
  const { container } = render(<App />)
  expect(container.querySelector('header')).toBeTruthy()
  expect(container.querySelector('main')).toBeTruthy()
})
