import { fireEvent, render, screen } from '@testing-library/react'
import TeamLogo from './TeamLogo'

const team = { name: 'Manchester City', logo: '/logos/1.png', abbr: 'MCI', colors: ['#6CABDD', '#1C2C5B'] }

test('renders the logo image', () => {
  render(<TeamLogo team={team} />)
  expect(screen.getByRole('img', { name: 'Manchester City logo' })).toHaveAttribute('src', '/logos/1.png')
})

test('falls back to an abbreviation badge when the image fails', () => {
  render(<TeamLogo team={team} />)
  fireEvent.error(screen.getByRole('img', { name: 'Manchester City logo' }))
  const badge = screen.getByRole('img', { name: 'Manchester City logo' })
  expect(badge.tagName.toLowerCase()).toBe('svg')
  expect(badge).toHaveTextContent('MCI')
})
