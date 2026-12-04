import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/index.js'
import { formatPrice } from '../lib/format.js'

const STATUS = { active: 'Идэвхтэй', sold: 'Зарагдсан', hidden: 'Мэдэгдлийн улмаас нуугдсан' }

// US-11 засах/устгах, US-12 зарагдсан гэж тэмдэглэх
export default function MyListings() {
  const [items, setItems] = useState(null)
  const load = () => api.myListings().then(setItems)
  useEffect(() => { load() }, [])

  async function markSold(id) { await api.updateListing(id, { status: 'sold' }); load() }
  async function remove(id) {
    if (!window.confirm('Энэ зарыг устгах уу?')) return
    await api.deleteListing(id); load()
  }

  if (items === null) return <p className="muted">Ачаалж байна…</p>
  return (
    <section>
      <div className="row-between"><h1>Миний зарууд</h1><Link className="btn primary" to="/listings/new">+ Зар нэмэх</Link></div>
      {items.length === 0 ? <p className="empty">Танд одоогоор зар байхгүй байна.</p> : (
        <ul className="list">
          {items.map((l) => (
            <li key={l.id} className="list-item">
              <div>
                <Link to={`/listings/${l.id}`} className="strong">{l.title}</Link>
                <div className="muted small">{l.course_code} · {formatPrice(l.price)} · {STATUS[l.status]}</div>
              </div>
              <div className="actions">
                <Link className="btn small" to={`/listings/${l.id}/edit`}>Засах</Link>
                {l.status === 'active' && <button className="btn small" onClick={() => markSold(l.id)}>Зарагдсан</button>}
                <button className="btn small danger" onClick={() => remove(l.id)}>Устгах</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
