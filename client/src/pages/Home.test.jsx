import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { AuthProvider } from '../auth/AuthContext'
import * as api from '../data/api'
import Home from './Home'

const loginAs = (id, username) => localStorage.setItem('goalitics.user', JSON.stringify({ id, username }))

const renderHome = (overrides = {}) =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <Home api={{ ...api, ...overrides }} />
      </AuthProvider>
    </MemoryRouter>,
  )

beforeEach(() => localStorage.clear())

test('logged out shows the welcome page with preview data and logos', async () => {
  renderHome()
  expect(await screen.findByRole('heading', { name: 'Latest results' })).toBeInTheDocument()
  expect(screen.queryByText('Every league. Every stat.')).toBeNull()
  expect(screen.getByText('Premier League')).toBeInTheDocument()
  expect(screen.getByText('Harry Kane')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: 'Premier League logo' })).toHaveAttribute('src', '/logos/leagues/1.png')
  expect(screen.getAllByRole('img', { name: 'Real Madrid logo' })[0]).toHaveAttribute('src', '/logos/5.png')
})

test('logged in with tracked teams shows My Teams', async () => {
  loginAs(1, 'alex_smith')
  renderHome()
  expect(await screen.findByRole('heading', { name: 'Welcome back, alex_smith' })).toBeInTheDocument()
  expect(await screen.findByRole('heading', { name: 'Manchester City' })).toBeInTheDocument()
  expect(screen.getByText('91')).toBeInTheDocument()
  expect(screen.getByText(/PTS/)).toBeInTheDocument()
  expect(screen.getByText('64')).toBeInTheDocument()
  expect(screen.getByText(/WINS/)).toBeInTheDocument()
  expect(screen.getByText('Erling Haaland')).toBeInTheDocument()
})

test('logged in with zero tracked teams shows the welcome page', async () => {
  loginAs(1, 'alex_smith')
  renderHome({ getTrackedTeams: async () => [] })
  expect(await screen.findByRole('heading', { name: 'Latest results' })).toBeInTheDocument()
})

test('missing game and missing standing render placeholders', async () => {
  loginAs(1, 'alex_smith')
  const team = { id: 99, name: 'Test FC', logo: '/logos/99.png', abbr: 'TFC', colors: ['#000', '#fff'], league: null, position: null, value: null, unit: 'PTS', lastResult: null }
  renderHome({ getTrackedTeams: async () => [team], getTrackedPlayers: async () => [] })
  expect(await screen.findByText('Test FC')).toBeInTheDocument()
  expect(screen.getByText('No games yet')).toBeInTheDocument()
  expect(screen.getByText('—')).toBeInTheDocument()
})
