import { useEffect, useState } from 'react'
import AccountWidget from './components/AccountWidget'
import LoginModal from './components/LoginModal'
import LeaderboardsCard from './components/LeaderboardsCard'
import AdminDashboard from './components/AdminDashboard'
import useAccount from './hooks/useAccount'
import { fetchGameSettings } from './services/accountsApi'
import './App.css'

const WEBSITES = [
  {
    name: 'Castle Creek Lodge',
    description: 'Our rental property.',
    href: 'https://castlecreeklodge.com',
    icon: '🏔️',
    accent: '#4fa37a',
  },
  {
    name: 'Big Chair River House',
    description: 'Our rental property.',
    href: 'https://bigchairriverhouse.com/',
    icon: '🏡',
    accent: '#3fa7a0',
  },
  {
    name: 'Boulder Ridge POA',
    description: 'The property owners association we live in - and built the site for.',
    href: 'https://boulderridgepoa-mchenry.org/',
    icon: '🏘️',
    accent: '#5b8def',
  },
  {
    name: 'JNK Contracting',
    description: 'Contracting services.',
    href: 'https://jnk-contracting.com/',
    icon: '🛠️',
    accent: '#d4a72c',
  },
]

const GAMES = [
  {
    gameKey: 'herodetails',
    name: 'Hero Details',
    description: 'Cooperative dice-and-deckbuilder browser game.',
    href: 'https://herodetails.matthewbulkley.com',
    icon: '⚔️',
    accent: '#e8862c',
  },
  {
    gameKey: 'cluetations',
    name: 'ClueTations',
    description: 'Crack the cipher, guess the quote.',
    href: 'https://cluetations.matthewbulkley.com',
    icon: '🔎',
    accent: '#c084fc',
  },
  {
    gameKey: 'twogether',
    name: 'Twogether',
    description: '2-player co-op puzzle game - play together online, from any device.',
    href: 'https://twogether.matthewbulkley.com',
    icon: '🤝',
    accent: '#e63946',
  },
  {
    gameKey: 'battleship',
    name: 'Battleship',
    description: '2-player Battleship on a 6x6 grid - Radar Scan and Barrage included.',
    href: 'https://battleship.matthewbulkley.com',
    icon: '🚢',
    accent: '#4fd1c5',
  },
  {
    gameKey: 'splitcontrol',
    name: 'Split Control',
    description: '2-player co-op circuit puzzle - you each control half the tiles.',
    href: 'https://splitcontrol.matthewbulkley.com',
    icon: '🔌',
    accent: '#e67e3a',
  },
  {
    gameKey: 'towerdefense',
    name: 'Tower Defense',
    description: 'Solo roguelite siege - 20 rounds, random Common/Rare/Epic/Legendary tower drops.',
    href: 'https://towerdefense.matthewbulkley.com',
    icon: '🏹',
    accent: '#f59e0b',
  },
  {
    gameKey: 'blackjack',
    name: 'Blackjack',
    description: 'Networked casino blackjack - sit at a shared table, bet chips, start at $1000.',
    href: 'https://blackjack.matthewbulkley.com',
    icon: '🃏',
    accent: '#2e7d4f',
  },
  {
    gameKey: 'warmer',
    name: 'Words on Fire',
    description: 'Follow the heat and find the hidden word - every guess shows how close you are in meaning.',
    href: 'https://wordsonfire.matthewbulkley.com',
    icon: '🔥',
    accent: '#ff6b35',
  },
  {
    gameKey: 'rummikub',
    name: 'Rummikub',
    description: '2-6 player tile table - meld 30+ to get on the board, then race to play every tile.',
    href: 'https://rummikub.matthewbulkley.com',
    icon: '🀄',
    accent: '#d9a441',
  },
  {
    gameKey: 'bingo',
    name: 'Bingo',
    description: '1-20 player bingo room - up to 4 cards each, Normal/Double/Blackout/4 Corners.',
    href: 'https://bingo.matthewbulkley.com',
    icon: '🅱️',
    accent: '#c58bff',
  },
]

function SiteCard({ site }) {
  return (
    <a
      className="site-card"
      href={site.href}
      target="_blank"
      rel="noreferrer"
      style={{ '--accent': site.accent }}
    >
      <span className="site-card-icon" aria-hidden="true">{site.icon}</span>
      <span className="site-card-name">{site.name}</span>
      <span className="site-card-description">{site.description}</span>
      <span className="site-card-link">Visit →</span>
    </a>
  )
}

function Section({ title, sites }) {
  return (
    <section className="dashboard-section">
      <h2 className="dashboard-section-title">{title}</h2>
      <div className="site-grid">
        {sites.map((site) => (
          <SiteCard key={site.name} site={site} />
        ))}
      </div>
    </section>
  )
}

function App() {
  const [showLogin, setShowLogin] = useState(false)
  const [view, setView] = useState('home')
  // Fail open: if this call errors, show every game rather than hide the whole
  // section over a config hiccup - a disabled game is an edit away, not a visitor-facing outage.
  const [enabledKeys, setEnabledKeys] = useState(null)
  const account = useAccount()

  useEffect(() => {
    fetchGameSettings()
      .then((settings) => setEnabledKeys(new Set(settings.filter((s) => s.enabled).map((s) => s.gameKey))))
      .catch(() => setEnabledKeys(null))
  }, [])

  const visibleGames = enabledKeys ? GAMES.filter((g) => enabledKeys.has(g.gameKey)) : GAMES

  if (view === 'admin' && account.isAdmin) {
    return <AdminDashboard token={account.token} games={GAMES} onBack={() => setView('home')} />
  }

  return (
    <main className="dashboard">
      <AccountWidget
        isLoggedIn={account.isLoggedIn}
        isChecking={account.isChecking}
        username={account.username}
        onSignIn={() => setShowLogin(true)}
        onSignOut={account.logout}
      />

      {account.isAdmin && (
        <button type="button" className="admin-entry-button" onClick={() => setView('admin')}>
          🛠️ Admin
        </button>
      )}

      <header className="dashboard-header">
        <h1>Matthew Bulkley</h1>
        <p>A few of the things I've built.</p>
      </header>

      <Section title="Games" sites={visibleGames} />
      <Section title="My Websites" sites={WEBSITES} />
      <LeaderboardsCard />

      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onLoginGuest={account.loginGuest}
          onRegisterPassword={account.registerPassword}
          onLoginPassword={account.loginPassword}
        />
      )}
    </main>
  )
}

export default App
