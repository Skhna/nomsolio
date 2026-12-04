import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../api/index.js'
import { useAuth } from '../lib/auth.jsx'

// US-02 нэвтрэх
export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const { refresh } = useAuth()
  const navigate = useNavigate()
  const from = useLocation().state?.from ?? '/'
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    try { await api.login(form); await refresh(); navigate(from) } catch (err) { setError(err.message) }
  }
  return (
    <section className="narrow">
      <h1>Нэвтрэх</h1>
      <form className="form" onSubmit={submit} noValidate>
        {error && <p className="error">{error}</p>}
        <label>Имэйл<input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
        <label>Нууц үг<input type="password" value={form.password} onChange={set('password')} autoComplete="current-password" /></label>
        <button className="btn primary">Нэвтрэх</button>
      </form>
      <p className="muted">Бүртгэлгүй юу? <Link to="/register">Бүртгүүлэх</Link></p>
    </section>
  )
}
