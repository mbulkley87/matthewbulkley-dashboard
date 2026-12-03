// Shared across every game/site under matthewbulkley.com - see the
// accounts-service repo.
const BASE_URL = import.meta.env.VITE_ACCOUNTS_API_URL || 'https://accounts.matthewbulkley.com'

async function parseOrThrow(response) {
  if (response.ok) {
    // Score submission returns 200 with an empty body, not 204 -
    // response.json() throws SyntaxError on "", so check for actual
    // content first rather than trusting the status code.
    const text = await response.text()
    return text ? JSON.parse(text) : null
  }
  const message = await response.text().catch(() => '')
  throw new Error(message || `Request failed (${response.status})`)
}

export async function loginAsGuest(username) {
  const response = await fetch(`${BASE_URL}/api/auth/guest`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  })
  return parseOrThrow(response)
}

// Unlike loginAsGuest, this identity CAN be logged back into later from any
// browser - recommended over guest for anyone who wants to stay signed in
// across every site here.
export async function registerWithPassword(username, password) {
  const response = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  return parseOrThrow(response)
}

export async function loginWithPassword(username, password) {
  const response = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
  return parseOrThrow(response)
}

export async function fetchCurrentUser(token) {
  const response = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  return parseOrThrow(response)
}

export async function fetchLeaderboard(game, limit = 20) {
  const response = await fetch(`${BASE_URL}/api/leaderboard/${game}?limit=${limit}`)
  return parseOrThrow(response)
}

// Public - which games should currently show up on the dashboard. Admin-only writes
// to this live under /api/admin/games/{key}/enabled, see the adminSetGameEnabled below.
export async function fetchGameSettings() {
  const response = await fetch(`${BASE_URL}/api/games`)
  return parseOrThrow(response)
}

function authHeaders(token) {
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }
}

export async function adminListUsers(token) {
  const response = await fetch(`${BASE_URL}/api/admin/users`, { headers: authHeaders(token) })
  return parseOrThrow(response)
}

export async function adminCreateUser(token, username, password, role) {
  const response = await fetch(`${BASE_URL}/api/admin/users`, {
    method: 'POST', headers: authHeaders(token), body: JSON.stringify({ username, password, role }),
  })
  return parseOrThrow(response)
}

export async function adminDeleteUser(token, userId) {
  const response = await fetch(`${BASE_URL}/api/admin/users/${userId}`, {
    method: 'DELETE', headers: authHeaders(token),
  })
  return parseOrThrow(response)
}

export async function adminSetRole(token, userId, role) {
  const response = await fetch(`${BASE_URL}/api/admin/users/${userId}/role`, {
    method: 'PUT', headers: authHeaders(token), body: JSON.stringify({ role }),
  })
  return parseOrThrow(response)
}

export async function adminSetPassword(token, userId, newPassword) {
  const response = await fetch(`${BASE_URL}/api/admin/users/${userId}/password`, {
    method: 'PUT', headers: authHeaders(token), body: JSON.stringify({ newPassword }),
  })
  return parseOrThrow(response)
}

export async function adminResetLeaderboardScore(token, game, userId) {
  const response = await fetch(`${BASE_URL}/api/admin/leaderboard/${game}/${userId}`, {
    method: 'DELETE', headers: authHeaders(token),
  })
  return parseOrThrow(response)
}

export async function adminSetGameEnabled(token, gameKey, enabled) {
  const response = await fetch(`${BASE_URL}/api/admin/games/${gameKey}/enabled`, {
    method: 'PUT', headers: authHeaders(token), body: JSON.stringify({ enabled }),
  })
  return parseOrThrow(response)
}

// Words on Fire's own backend, not accounts-service - see AdminWordsController in the warmer repo.
const WARMER_API = 'https://api-warmer.matthewbulkley.com'

export async function adminListWarmerWords(token) {
  const response = await fetch(`${WARMER_API}/api/admin/warmer/words`, { headers: authHeaders(token) })
  return parseOrThrow(response)
}

export async function adminAddWarmerWord(token, word) {
  const response = await fetch(`${WARMER_API}/api/admin/warmer/words`, {
    method: 'POST', headers: authHeaders(token), body: JSON.stringify({ word }),
  })
  return parseOrThrow(response)
}

export async function adminRemoveWarmerWord(token, word) {
  const response = await fetch(`${WARMER_API}/api/admin/warmer/words/${encodeURIComponent(word)}`, {
    method: 'DELETE', headers: authHeaders(token),
  })
  return parseOrThrow(response)
}

// Blackjack's own backend, not accounts-service - see AdminController in the blackjack repo.
const BLACKJACK_API = 'https://api-blackjack.matthewbulkley.com'

export async function adminResetBlackjackBusts(token, username) {
  const response = await fetch(`${BLACKJACK_API}/api/admin/players/${encodeURIComponent(username)}/reset-busts`, {
    method: 'PUT', headers: authHeaders(token),
  })
  return parseOrThrow(response)
}
