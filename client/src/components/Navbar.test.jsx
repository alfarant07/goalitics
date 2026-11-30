import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AuthProvider } from '../auth/AuthContext'
import Navbar from './Navbar'

const renderNav = (onLoginClick = () => {}) =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <Navbar onLoginClick={onLoginClick} />
      </AuthProvider>
    </MemoryRouter>,
  )

beforeEach(() => localStorage.clear())

test('nav links point to their pages', () => {
  renderNav()
  const nav = screen.getByRole('navigation', { name: 'Main' })
  for (const [name, href] of [['Leagues', '/leagues'], ['Sports', '/sports'], ['Teams', '/teams'], ['Players', '/players']]) {
    expect(within(nav).getByRole('link', { name })).toHaveAttribute('href', href)
  }
})

test('logged out: Log in button calls onLoginClick', async () => {
  const onLoginClick = vi.fn()
  renderNav(onLoginClick)
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
  expect(onLoginClick).toHaveBeenCalledOnce()
})

test('logged in: initials, account menu, log out', async () => {
  localStorage.setItem('goalitics.user', JSON.stringify({ id: 1, username: 'alex_smith' }))
  renderNav()
  const account = screen.getByRole('button', { name: 'Account menu' })
  expect(account).toHaveTextContent('AS')
  await userEvent.click(account)
  expect(screen.queryByRole('menu')).toBeNull() // disclosure, not an ARIA menu
  await userEvent.click(screen.getByRole('button', { name: 'Log out' }))
  expect(screen.getByRole('button', { name: 'Log in' })).toHaveFocus()
})

test('mobile menu button toggles a stacked link panel', async () => {
  renderNav()
  const toggle = screen.getByRole('button', { name: 'Open menu' })
  expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await userEvent.click(toggle)
  expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByRole('navigation', { name: 'Mobile' })).toBeInTheDocument()
})
