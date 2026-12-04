import { Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import { isDemoMode } from './lib/supabase.js'

export default function App() {
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">📚 НомСолио</Link>
        {isDemoMode && <span className="badge">Демо горим</span>}
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">СЭЗИС · ISM432 · Бие даалт 2</footer>
    </div>
  )
}
