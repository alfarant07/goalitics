import { useState } from 'react'
import { Route, Routes } from 'react-router'
import LoginDialog from './components/LoginDialog'
import Navbar from './components/Navbar'
import ComingSoon from './pages/ComingSoon'
import Home from './pages/Home'

export default function App() {
  const [loginOpen, setLoginOpen] = useState(false)
  const openLogin = () => setLoginOpen(true)

  return (
    <>
      <Navbar onLoginClick={openLogin} />
      <Routes>
        <Route path="/" element={<Home onGetStarted={openLogin} />} />
        <Route path="/leagues" element={<ComingSoon title="Leagues" />} />
        <Route path="/sports" element={<ComingSoon title="Sports" />} />
        <Route path="/teams" element={<ComingSoon title="Teams" />} />
        <Route path="/players" element={<ComingSoon title="Players" />} />
      </Routes>
      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  )
}
