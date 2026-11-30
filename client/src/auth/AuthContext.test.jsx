import { renderHook, act } from '@testing-library/react'
import { AuthProvider, useAuth } from './AuthContext'

const KEY = 'goalitics.user'
const setup = () => renderHook(() => useAuth(), { wrapper: AuthProvider })

beforeEach(() => localStorage.clear())

test('login sets user and persists it', async () => {
  const { result } = setup()
  await act(() => result.current.login('alex_smith', 'password123'))
  expect(result.current.user.username).toBe('alex_smith')
  expect(JSON.parse(localStorage.getItem(KEY))).toEqual({ id: 1, username: 'alex_smith' })
})

test('logout clears user and storage', async () => {
  const { result } = setup()
  await act(() => result.current.login('alex_smith', 'password123'))
  act(() => result.current.logout())
  expect(result.current.user).toBeNull()
  expect(localStorage.getItem(KEY)).toBeNull()
})

test('restores a stored user on mount', () => {
  localStorage.setItem(KEY, JSON.stringify({ id: 2, username: 'sarah_j' }))
  expect(setup().result.current.user).toEqual({ id: 2, username: 'sarah_j' })
})

test('corrupt stored value counts as logged out', () => {
  localStorage.setItem(KEY, '{bad json')
  expect(setup().result.current.user).toBeNull()
})

test('stored user without numeric id counts as logged out', () => {
  localStorage.setItem(KEY, JSON.stringify({ username: 'alex_smith' }))
  expect(setup().result.current.user).toBeNull()
})

test('failed login leaves user logged out and rethrows', async () => {
  const { result } = setup()
  await expect(act(() => result.current.login('alex_smith', 'nope'))).rejects.toThrow('Invalid username or password')
  expect(result.current.user).toBeNull()
})
