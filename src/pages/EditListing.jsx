import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/index.js'
import ListingForm from '../components/ListingForm.jsx'

// US-11 зар засах
export default function EditListing() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [listing, setListing] = useState(undefined)
  useEffect(() => { api.getListing(id).then(setListing) }, [id])
  if (listing === undefined) return <p className="muted">Ачаалж байна…</p>
  if (!listing) return <p>Зар олдсонгүй.</p>
  return (
    <section className="narrow">
      <h1>Зар засах</h1>
      <ListingForm initial={listing} submitLabel="Хадгалах" onSubmit={async (form, photo) => {
        await api.updateListing(id, form, photo)
        navigate('/my/listings')
      }} />
    </section>
  )
}
