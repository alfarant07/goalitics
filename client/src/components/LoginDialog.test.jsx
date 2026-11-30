import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider } from '../auth/AuthContext'
import * as api from '../data/api'
import LoginDialog from './LoginDialog'

const renderDialog = (onClose = vi.fn()) => {
  render(
    <AuthProvider>
      <LoginDialog open onClose={onClose} />
    </AuthProvider>,
  )
  return onClose
}

const submit = async (username, password) => {
  await userEvent.type(screen.getByLabelText('Username'), username)
  await userEvent.type(screen.getByLabelText('Password'), password)
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }))
}

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

test('shows labelled inputs and demo hint', () => {
  renderDialog()
  expect(screen.getByLabelText('Username')).toBeInTheDocument()
  expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
  expect(screen.getByText('Demo: any seed username, password password123')).toBeInTheDocument()
})

test('focus starts in the Username input', () => {
  renderDialog()
  expect(screen.getByLabelText('Username')).toHaveFocus()
})

test('wrong password shows error and stays open', async () => {
  const onClose = renderDialog()
  await submit('alex_smith', 'wrong')
  expect(await screen.findByText('Invalid username or password')).toBeInTheDocument()
  expect(onClose).not.toHaveBeenCalled()
})

test('correct password calls onClose', async () => {
  const onClose = renderDialog()
  await submit('alex_smith', 'password123')
  expect(onClose).toHaveBeenCalled()
})

test('submit button disabled while pending', async () => {
  let resolve
  vi.spyOn(api, 'login').mockReturnValue(new Promise((r) => (resolve = r)))
  renderDialog()
  await submit('alex_smith', 'password123')
  expect(screen.getByRole('button', { name: /Logging in/ })).toBeDisabled()
  resolve({ id: 1, username: 'alex_smith' })
})
