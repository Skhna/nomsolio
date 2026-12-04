import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/index.js'
import { REQUEST_STATUS_LABEL } from '../lib/logic.js'

const TYPE = { buy: 'Худалдан авах', exchange: 'Солилцох' }

// US-09 илгээсэн хүсэлт, US-10 ирсэн хүсэлтэд хариулах
export default function Requests() {
  const [data, setData] = useState(null)
  const load = () => api.myRequests().then(setData)
  useEffect(() => { load() }, [])
  async function respond(id, status) { await api.respondRequest(id, status); load() }

  if (data === null) return <p className="muted">Ачаалж байна…</p>
  return (
    <section>
      <h1>Хүсэлтүүд</h1>
      <h2>Надад ирсэн</h2>
      {data.incoming.length === 0 ? <p className="empty">Ирсэн хүсэлт алга.</p> : (
        <ul className="list">
          {data.incoming.map((r) => (
            <li key={r.id} className="list-item">
              <div>
                <Link to={`/listings/${r.listing_id}`} className="strong">{r.listing_title}</Link>
                <div className="small">{r.buyer_name} · {TYPE[r.type]}</div>
                {r.message && <div className="muted small">«{r.message}»</div>}
              </div>
              {r.status === 'pending' ? (
                <div className="actions">
                  <button className="btn small primary" onClick={() => respond(r.id, 'accepted')}>Зөвшөөрөх</button>
                  <button className="btn small" onClick={() => respond(r.id, 'rejected')}>Татгалзах</button>
                </div>
              ) : <span className={`tag ${r.status}`}>{REQUEST_STATUS_LABEL[r.status]}</span>}
            </li>
          ))}
        </ul>
      )}
      <h2>Миний илгээсэн</h2>
      {data.outgoing.length === 0 ? <p className="empty">Илгээсэн хүсэлт алга.</p> : (
        <ul className="list">
          {data.outgoing.map((r) => (
            <li key={r.id} className="list-item">
              <div>
                <Link to={`/listings/${r.listing_id}`} className="strong">{r.listing_title}</Link>
                <div className="small">{r.seller_name} · {TYPE[r.type]}</div>
                {r.seller_contact && (
                  <div className="success small">Холбоо барих: {r.seller_contact.phone || '—'} · {r.seller_contact.email}</div>
                )}
              </div>
              <span className={`tag ${r.status}`}>{REQUEST_STATUS_LABEL[r.status]}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
