import { useState } from 'react'
import { Route, Routes } from 'react-router'
import LoginDialog from './components/LoginDialog'
import Navbar from './components/Navbar'
import ComingSoon from './pages/ComingSoon'
import Home from './pages/Home'
import Leagues from './pages/Leagues'
import Players from './pages/Players'
import Report from './pages/Report'
import Teams from './pages/Teams'

export default function App() {
  const [loginOpen, setLoginOpen] = useState(false)
  const openLogin = () => setLoginOpen(true)

  return (
    <>
      <Navbar onLoginClick={openLogin} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/leagues" element={<Leagues />} />
        <Route path="/sports" element={<ComingSoon title="Sports" />} />
        <Route path="/teams" element={<Teams />} />
        <Route path="/players" element={<Players />} />
        <Route path="/report" element={<Report />} />
      </Routes>
      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  )
}
