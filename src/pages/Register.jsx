import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/index.js'
import { useAuth } from '../lib/auth.jsx'

// US-01 бүртгүүлэх
export default function Register() {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '' })
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const { refresh } = useAuth()
  const navigate = useNavigate()
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!form.full_name.trim() || !form.email.trim()) return setError('Нэр, имэйлээ оруулна уу')
    if (form.password.length < 6) return setError('Нууц үг 6-аас доошгүй тэмдэгттэй байна')
    try {
      await api.register(form)
      await refresh()
      if (api.mode === 'demo') navigate('/')
      else setDone(true)
    } catch (err) { setError(err.message) }
  }

  if (done) return <section className="narrow"><h1>Бүртгэл үүслээ</h1><p>{form.email} хаяг руу баталгаажуулах холбоос илгээлээ. Холбоос дээр дарсны дараа нэвтэрнэ үү.</p></section>
  return (
    <section className="narrow">
      <h1>Бүртгүүлэх</h1>
      <form className="form" onSubmit={submit} noValidate>
        {error && <p className="error">{error}</p>}
        <label>Нэр<input value={form.full_name} onChange={set('full_name')} autoComplete="name" /></label>
        <label>Имэйл<input type="email" value={form.email} onChange={set('email')} autoComplete="email" /></label>
        <label>Утасны дугаар <span className="muted small">(зөвхөн хүсэлтээ зөвшөөрсөн хүнд харагдана)</span>
          <input type="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" />
        </label>
        <label>Нууц үг (6-аас доошгүй тэмдэгт)<input type="password" value={form.password} onChange={set('password')} autoComplete="new-password" /></label>
        <button className="btn primary">Бүртгүүлэх</button>
      </form>
      <p className="muted">Бүртгэлтэй юу? <Link to="/login">Нэвтрэх</Link></p>
    </section>
  )
}
