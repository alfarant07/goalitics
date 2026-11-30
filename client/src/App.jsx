import { Route, Routes } from 'react-router'
import Navbar from './components/Navbar'
import ComingSoon from './pages/ComingSoon'

const Home = () => <main />

export default function App() {
  return (
    <>
      <Navbar onLoginClick={() => {}} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/leagues" element={<ComingSoon title="Leagues" />} />
        <Route path="/sports" element={<ComingSoon title="Sports" />} />
        <Route path="/teams" element={<ComingSoon title="Teams" />} />
        <Route path="/players" element={<ComingSoon title="Players" />} />
      </Routes>
    </>
  )
}
