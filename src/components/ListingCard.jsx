import { Link } from 'react-router-dom'
import { formatPrice } from '../lib/format.js'

export default function ListingCard({ listing }) {
  return (
    <Link to={`/listings/${listing.id}`} className="card">
      <div className="card-photo">
        {listing.photo_url ? <img src={listing.photo_url} alt={listing.title} loading="lazy" /> : <span aria-hidden>📘</span>}
      </div>
      <div className="card-body">
        <div className="card-title">{listing.title}</div>
        <div className="muted small">{listing.course_code} · {listing.condition}</div>
        <div className={listing.price == null ? 'price exchange' : 'price'}>{formatPrice(listing.price)}</div>
      </div>
    </Link>
  )
}
