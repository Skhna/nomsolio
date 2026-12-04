import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/index.js'
import { useAuth } from '../lib/auth.jsx'
import { formatPrice } from '../lib/format.js'
import { REPORT_REASONS, requestBlockReason } from '../lib/logic.js'

// US-07 дэлгэрэнгүй, US-09 хүсэлт илгээх, US-13 мэдэгдэх
export default function ListingDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const [listing, setListing] = useState(undefined)
  const [myRequests, setMyRequests] = useState([])
  const [req, setReq] = useState({ type: 'buy', message: '' })
  const [reportReason, setReportReason] = useState('')
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  useEffect(() => { api.getListing(id).then(setListing) }, [id])
  useEffect(() => { if (user) api.allMyRequestKeys().then(setMyRequests) }, [user, msg])

  if (listing === undefined) return <p className="muted">Ачаалж байна…</p>
  if (!listing) return <section><p>Зар олдсонгүй эсвэл нуугдсан байна.</p><Link to="/">Нүүр хуудас</Link></section>

  const block = requestBlockReason({ user, listing, existingRequests: myRequests })
  async function sendRequest(e) {
    e.preventDefault(); setError('')
    try { await api.sendRequest(listing.id, req); setMsg('Хүсэлт илгээгдлээ. Зарагч зөвшөөрвөл холбоо барих мэдээлэл нь «Хүсэлтүүд» хэсэгт гарна.') } catch (err) { setError(err.message) }
  }
  async function report(e) {
    e.preventDefault(); setError('')
    if (!reportReason) return setError('Мэдэгдэх шалтгаанаа сонгоно уу')
    try { await api.reportListing(listing.id, reportReason); setMsg('Мэдэгдэл хүлээж авлаа. Баярлалаа.'); setReportReason('') } catch (err) { setError(err.message) }
  }

  return (
    <section className="detail">
      <div className="detail-photo">
        {listing.photo_url ? <img src={listing.photo_url} alt={listing.title} /> : <span aria-hidden>📘</span>}
      </div>
      <div className="detail-info">
        <h1>{listing.title}</h1>
        <div className={listing.price == null ? 'price big exchange' : 'price big'}>{formatPrice(listing.price)}</div>
        <dl>
          <dt>Хичээл</dt><dd>{listing.course_code}</dd>
          <dt>Төлөв</dt><dd>{listing.condition}</dd>
          <dt>Зарагч</dt><dd>{listing.seller_name}</dd>
          {listing.status !== 'active' && (<><dt>Байдал</dt><dd>{listing.status === 'sold' ? 'Зарагдсан' : 'Нуугдсан'}</dd></>)}
        </dl>
        {listing.description && <p className="description">{listing.description}</p>}
        {msg && <p className="success">{msg}</p>}
        {error && <p className="error">{error}</p>}

        {block === 'own' ? (
          <p className="muted">Энэ бол таны зар. <Link to="/my/listings">Миний зарууд</Link> хэсгээс засах боломжтой.</p>
        ) : !user ? (
          <p><Link to="/login" state={{ from: `/listings/${listing.id}` }}>Нэвтэрч</Link> хүсэлт илгээнэ үү.</p>
        ) : block ? (
          <p className="muted">{block}</p>
        ) : (
          <form className="form" onSubmit={sendRequest}>
            <fieldset className="segmented">
              <label><input type="radio" name="type" checked={req.type === 'buy'} onChange={() => setReq({ ...req, type: 'buy' })} /> Худалдан авах</label>
              <label><input type="radio" name="type" checked={req.type === 'exchange'} onChange={() => setReq({ ...req, type: 'exchange' })} /> Солилцох</label>
            </fieldset>
            <textarea rows="2" value={req.message} onChange={(e) => setReq({ ...req, message: e.target.value })}
              placeholder={req.type === 'exchange' ? 'Ямар номоор солилцох вэ?' : 'Зарагчид бичих зурвас'} />
            <button className="btn primary">Хүсэлт илгээх</button>
          </form>
        )}

        {user && block !== 'own' && (
          <details className="report">
            <summary>Зарыг мэдэгдэх</summary>
            <form onSubmit={report} className="form">
              <select value={reportReason} onChange={(e) => setReportReason(e.target.value)} aria-label="Шалтгаан">
                <option value="">Шалтгаан сонгох…</option>
                {REPORT_REASONS.map((r) => <option key={r}>{r}</option>)}
              </select>
              <button className="btn">Мэдэгдэх</button>
            </form>
          </details>
        )}
      </div>
    </section>
  )
}
