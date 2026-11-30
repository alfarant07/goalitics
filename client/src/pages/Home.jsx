import { useEffect, useState } from 'react'
import { useAuth } from '../auth/AuthContext'
import * as defaultApi from '../data/api'
import MyTeams from './MyTeams'
import Welcome from './Welcome'

function LoadingTeams() {
  return (
    <main className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-12 md:grid-cols-2" aria-busy="true">
      <div className="card h-24 animate-pulse" />
      <div className="card h-24 animate-pulse" />
    </main>
  )
}

export default function Home({ onGetStarted, api = defaultApi }) {
  const { user } = useAuth()
  const [mine, setMine] = useState(null) // { userId, teams, players }

  useEffect(() => {
    if (!user) return
    let live = true
    Promise.all([api.getTrackedTeams(user.id), api.getTrackedPlayers(user.id)]).then(
      ([teams, players]) => live && setMine({ userId: user.id, teams, players }),
    )
    return () => { live = false }
  }, [user, api])

  if (user) {
    if (mine?.userId !== user.id) return <LoadingTeams />
    if (mine.teams.length) return <MyTeams username={user.username} teams={mine.teams} players={mine.players} />
  }
  return <Welcome api={api} onGetStarted={onGetStarted} />
}
