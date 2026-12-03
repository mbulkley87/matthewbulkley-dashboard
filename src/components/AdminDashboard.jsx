import { useEffect, useState } from 'react'
import {
  adminListUsers, adminCreateUser, adminDeleteUser, adminSetRole, adminSetPassword,
  adminResetLeaderboardScore, adminSetGameEnabled, fetchGameSettings,
  adminListWarmerWords, adminAddWarmerWord, adminRemoveWarmerWord,
  adminResetBlackjackBusts,
} from '../services/accountsApi'

function UsersSection({ token }) {
  const [users, setUsers] = useState(null)
  const [error, setError] = useState(null)
  const [newUsername, setNewUsername] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [newRole, setNewRole] = useState('USER')
  const [passwordDrafts, setPasswordDrafts] = useState({})

  function load() {
    adminListUsers(token).then(setUsers).catch((err) => setError(err.message))
  }

  useEffect(load, [token])

  async function handleCreate(event) {
    event.preventDefault()
    setError(null)
    try {
      await adminCreateUser(token, newUsername, newPassword, newRole)
      setNewUsername('')
      setNewPassword('')
      setNewRole('USER')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleToggleRole(user) {
    setError(null)
    try {
      await adminSetRole(token, user.id, user.role === 'ADMIN' ? 'USER' : 'ADMIN')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleDelete(user) {
    if (!window.confirm(`Delete ${user.username}? This can't be undone.`)) return
    setError(null)
    try {
      await adminDeleteUser(token, user.id)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleSetPassword(user) {
    const value = passwordDrafts[user.id] || ''
    setError(null)
    try {
      await adminSetPassword(token, user.id, value)
      setPasswordDrafts((d) => ({ ...d, [user.id]: '' }))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="admin-section">
      <h2>Users</h2>
      {error && <p className="admin-error">{error}</p>}

      <form className="admin-inline-form" onSubmit={handleCreate}>
        <input placeholder="Username" value={newUsername} onChange={(e) => setNewUsername(e.target.value)} required />
        <input placeholder="Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
        <select value={newRole} onChange={(e) => setNewRole(e.target.value)}>
          <option value="USER">User</option>
          <option value="ADMIN">Admin</option>
        </select>
        <button type="submit" className="admin-button">+ Add user</button>
      </form>

      {!users ? <p className="admin-loading">Loading...</p> : (
        <table className="admin-table">
          <thead>
            <tr><th>Username</th><th>Provider</th><th>Role</th><th>Created</th><th>Password</th><th></th></tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.username}</td>
                <td>{user.authProvider}</td>
                <td>
                  <button type="button" className="admin-chip" onClick={() => handleToggleRole(user)}>
                    {user.role === 'ADMIN' ? '★ Admin' : 'User'}
                  </button>
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  {user.authProvider === 'PASSWORD' && (
                    <span className="admin-password-reset">
                      <input
                        type="password"
                        placeholder="New password"
                        value={passwordDrafts[user.id] || ''}
                        onChange={(e) => setPasswordDrafts((d) => ({ ...d, [user.id]: e.target.value }))}
                      />
                      <button type="button" className="admin-button-small" onClick={() => handleSetPassword(user)}>Set</button>
                    </span>
                  )}
                </td>
                <td>
                  <button type="button" className="admin-button-small admin-button-danger" onClick={() => handleDelete(user)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function GamesSection({ token, games }) {
  const [settings, setSettings] = useState(null)
  const [error, setError] = useState(null)

  function load() {
    fetchGameSettings().then((rows) => {
      const byKey = {}
      rows.forEach((r) => { byKey[r.gameKey] = r.enabled })
      setSettings(byKey)
    }).catch((err) => setError(err.message))
  }

  useEffect(load, [])

  async function handleToggle(gameKey, enabled) {
    setError(null)
    try {
      await adminSetGameEnabled(token, gameKey, enabled)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="admin-section">
      <h2>Games</h2>
      {error && <p className="admin-error">{error}</p>}
      {!settings ? <p className="admin-loading">Loading...</p> : (
        <div className="admin-game-toggle-list">
          {games.map((game) => (
            <label key={game.gameKey} className="admin-game-toggle">
              <input
                type="checkbox"
                checked={settings[game.gameKey] !== false}
                onChange={(e) => handleToggle(game.gameKey, e.target.checked)}
              />
              <span aria-hidden="true">{game.icon}</span>
              <span>{game.name}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

function LeaderboardResetSection({ token, games, users }) {
  const [userId, setUserId] = useState('')
  const [game, setGame] = useState('')
  const [status, setStatus] = useState(null)

  const resettableGames = games.filter((g) => g.gameKey !== 'blackjack')

  async function handleReset(event) {
    event.preventDefault()
    setStatus(null)
    try {
      await adminResetLeaderboardScore(token, game, userId)
      setStatus({ ok: true, message: 'Score reset.' })
    } catch (err) {
      setStatus({ ok: false, message: err.message })
    }
  }

  return (
    <div className="admin-section">
      <h2>Reset a leaderboard score</h2>
      <form className="admin-inline-form" onSubmit={handleReset}>
        <select value={userId} onChange={(e) => setUserId(e.target.value)} required>
          <option value="" disabled>Select user...</option>
          {(users || []).map((u) => <option key={u.id} value={u.id}>{u.username}</option>)}
        </select>
        <select value={game} onChange={(e) => setGame(e.target.value)} required>
          <option value="" disabled>Select game...</option>
          {resettableGames.map((g) => <option key={g.gameKey} value={g.gameKey}>{g.name}</option>)}
        </select>
        <button type="submit" className="admin-button">Reset score</button>
      </form>
      {status && <p className={status.ok ? 'admin-success' : 'admin-error'}>{status.message}</p>}
    </div>
  )
}

function BlackjackBustsSection({ token }) {
  const [username, setUsername] = useState('')
  const [status, setStatus] = useState(null)

  async function handleReset(event) {
    event.preventDefault()
    setStatus(null)
    try {
      await adminResetBlackjackBusts(token, username)
      setStatus({ ok: true, message: `Busted count reset for ${username}.` })
      setUsername('')
    } catch (err) {
      setStatus({ ok: false, message: err.message })
    }
  }

  return (
    <div className="admin-section">
      <h2>Blackjack - reset busted count</h2>
      <form className="admin-inline-form" onSubmit={handleReset}>
        <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
        <button type="submit" className="admin-button">Reset busted count</button>
      </form>
      {status && <p className={status.ok ? 'admin-success' : 'admin-error'}>{status.message}</p>}
    </div>
  )
}

function WarmerWordsSection({ token }) {
  const [words, setWords] = useState(null)
  const [error, setError] = useState(null)
  const [newWord, setNewWord] = useState('')

  function load() {
    adminListWarmerWords(token).then(setWords).catch((err) => setError(err.message))
  }

  useEffect(load, [token])

  async function handleAdd(event) {
    event.preventDefault()
    setError(null)
    try {
      await adminAddWarmerWord(token, newWord.trim().toLowerCase())
      setNewWord('')
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  async function handleRemove(word) {
    setError(null)
    try {
      await adminRemoveWarmerWord(token, word)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="admin-section">
      <h2>Words on Fire - answer words ({words ? words.length : '...'})</h2>
      {error && <p className="admin-error">{error}</p>}
      <form className="admin-inline-form" onSubmit={handleAdd}>
        <input placeholder="New word" value={newWord} onChange={(e) => setNewWord(e.target.value)} required />
        <button type="submit" className="admin-button">+ Add word</button>
      </form>
      {!words ? <p className="admin-loading">Loading...</p> : (
        <div className="admin-word-list">
          {words.map((word) => (
            <span key={word} className="admin-word-chip">
              {word}
              <button type="button" aria-label={`Remove ${word}`} onClick={() => handleRemove(word)}>×</button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function AdminDashboard({ token, games, onBack }) {
  const [users, setUsers] = useState(null)

  useEffect(() => {
    adminListUsers(token).then(setUsers).catch(() => {})
  }, [token])

  return (
    <main className="dashboard admin-dashboard">
      <header className="admin-dashboard-header">
        <h1>Admin</h1>
        <button type="button" className="admin-button" onClick={onBack}>← Back to dashboard</button>
      </header>

      <UsersSection token={token} />
      <GamesSection token={token} games={games} />
      <LeaderboardResetSection token={token} games={games} users={users} />
      <BlackjackBustsSection token={token} />
      <WarmerWordsSection token={token} />
    </main>
  )
}

export default AdminDashboard
