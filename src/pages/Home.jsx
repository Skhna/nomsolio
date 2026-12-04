import { useEffect, useMemo, useState } from 'react'
import { api } from '../api/index.js'
import { CONDITIONS, filterListings } from '../lib/logic.js'
import ListingCard from '../components/ListingCard.jsx'

// US-05 жагсаалт, US-06 хайлт, US-14 шүүлтүүр
export default function Home() {
  const [listings, setListings] = useState(null)
  const [filters, setFilters] = useState({ query: '', condition: '', mode: '', maxPrice: '' })
  useEffect(() => { api.listListings().then(setListings).catch(() => setListings([])) }, [])
  const shown = useMemo(() => filterListings(listings ?? [], filters), [listings, filters])
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value })

  return (
    <section>
      <h1>Сурах бичгээ хямд олж, уншсанаа дамжуул</h1>
      <div className="filters">
        <input type="search" className="search" value={filters.query} onChange={set('query')}
          placeholder="Хичээлийн код эсвэл номын нэрээр хайх (жишээ: ACC101)" aria-label="Хайх" />
        <select value={filters.condition} onChange={set('condition')} aria-label="Төлөв">
          <option value="">Бүх төлөв</option>
          {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={filters.mode} onChange={set('mode')} aria-label="Төрөл">
          <option value="">Зарах ба солилцох</option>
          <option value="sale">Зөвхөн зарах</option>
          <option value="exchange">Зөвхөн солилцох</option>
        </select>
        <input type="number" inputMode="numeric" value={filters.maxPrice} onChange={set('maxPrice')} placeholder="Дээд үнэ ₮" aria-label="Дээд үнэ" />
      </div>
      {listings === null ? (
        <p className="muted">Ачаалж байна…</p>
      ) : listings.length === 0 && api.mode === 'demo' ? (
        <div className="empty">
          <p>Одоогоор зар алга.</p>
          <button className="btn" onClick={async () => { await api.seedSamples(); setListings(await api.listListings()) }}>
            Жишээ зар ачаалах (тестэд зориулсан)
          </button>
        </div>
      ) : shown.length === 0 ? (
        <p className="empty">Ном олдсонгүй.</p>
      ) : (
        <div className="grid">{shown.map((l) => <ListingCard key={l.id} listing={l} />)}</div>
      )}
    </section>
  )
}
