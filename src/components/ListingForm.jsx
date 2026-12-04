import { useState } from 'react'
import { CONDITIONS, validateListing, validatePhoto } from '../lib/logic.js'

// US-03, US-04, US-11: зар нэмэх, засах маягт.
export default function ListingForm({ initial = {}, submitLabel, onSubmit }) {
  const [form, setForm] = useState({
    title: initial.title ?? '', course_code: initial.course_code ?? '', condition: initial.condition ?? '',
    price: initial.price ?? '', exchange: initial.price === null, description: initial.description ?? '',
  })
  const [photo, setPhoto] = useState(null)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  async function submit(e) {
    e.preventDefault()
    const errs = validateListing(form)
    const photoErr = validatePhoto(photo)
    if (photoErr) errs.photo = photoErr
    setErrors(errs)
    if (Object.keys(errs).length) return
    setBusy(true)
    try { await onSubmit(form, photo) } catch (err) { setErrors({ form: err.message }) } finally { setBusy(false) }
  }

  const field = (k) => (errors[k] ? 'invalid' : undefined)
  return (
    <form className="form" onSubmit={submit} noValidate>
      {errors.form && <p className="error">{errors.form}</p>}
      <label>Номын нэр *
        <input className={field('title')} value={form.title} onChange={set('title')} placeholder="Жишээ: Санхүүгийн нягтлан бодох бүртгэл" />
        {errors.title && <span className="error">{errors.title}</span>}
      </label>
      <label>Хичээлийн код *
        <input className={field('course_code')} value={form.course_code} onChange={set('course_code')} placeholder="Жишээ: ACC101" />
        {errors.course_code && <span className="error">{errors.course_code}</span>}
      </label>
      <label>Номын төлөв *
        <select className={field('condition')} value={form.condition} onChange={set('condition')}>
          <option value="">Сонгох…</option>
          {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
        </select>
        {errors.condition && <span className="error">{errors.condition}</span>}
      </label>
      <label className="check">
        <input type="checkbox" checked={form.exchange} onChange={set('exchange')} /> Зарахгүй, өөр номоор солилцоно
      </label>
      {!form.exchange && (
        <label>Үнэ (₮) *
          <input className={field('price')} type="number" inputMode="numeric" min="1" value={form.price} onChange={set('price')} placeholder="Жишээ: 15000" />
          {errors.price && <span className="error">{errors.price}</span>}
        </label>
      )}
      <label>Тайлбар
        <textarea rows="3" value={form.description} onChange={set('description')} placeholder="Номын байдал, хаана уулзаж болох г.м." />
      </label>
      <label>Зураг (JPG/PNG, 5MB хүртэл)
        <input className={field('photo')} type="file" accept="image/jpeg,image/png" onChange={(e) => setPhoto(e.target.files[0] ?? null)} />
        {errors.photo && <span className="error">{errors.photo}</span>}
      </label>
      <button className="btn primary" disabled={busy}>{busy ? 'Хадгалж байна…' : submitLabel}</button>
    </form>
  )
}
