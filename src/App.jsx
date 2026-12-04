import { Routes, Route, Link, NavLink, useNavigate } from 'react-router-dom'
import { api } from './api/index.js'
import { useAuth } from './lib/auth.jsx'
import RequireAuth from './components/RequireAuth.jsx'
import VerifyBanner from './components/VerifyBanner.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import NewListing from './pages/NewListing.jsx'
import EditListing from './pages/EditListing.jsx'
import ListingDetail from './pages/ListingDetail.jsx'
import MyListings from './pages/MyListings.jsx'
import Requests from './pages/Requests.jsx'
import NotFound from './pages/NotFound.jsx'

export default function App() {
  const { user } = useAuth()
  const navigate = useNavigate()
  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">📚 НомСолио</Link>
        {api.mode === 'demo' && <span className="badge" title="Өгөгдөл энэ браузерт хадгалагдана">Демо</span>}
        <nav className="nav">
          {user ? (
            <>
              <NavLink to="/listings/new">Зар нэмэх</NavLink>
              <NavLink to="/my/listings">Миний зарууд</NavLink>
              <NavLink to="/requests">Хүсэлтүүд</NavLink>
              <span className="muted small user-name">{user.full_name}</span>
              <button className="link" onClick={async () => { await api.logout(); navigate('/') }}>Гарах</button>
            </>
          ) : user === null ? (
            <>
              <NavLink to="/login">Нэвтрэх</NavLink>
              <NavLink to="/register" className="btn small primary">Бүртгүүлэх</NavLink>
            </>
          ) : null}
        </nav>
      </header>
      <VerifyBanner />
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/listings/new" element={<RequireAuth><NewListing /></RequireAuth>} />
          <Route path="/listings/:id" element={<ListingDetail />} />
          <Route path="/listings/:id/edit" element={<RequireAuth><EditListing /></RequireAuth>} />
          <Route path="/my/listings" element={<RequireAuth><MyListings /></RequireAuth>} />
          <Route path="/requests" element={<RequireAuth><Requests /></RequireAuth>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">СЭЗИС · ISM432 · Бие даалт 2</footer>
    </div>
  )
}
