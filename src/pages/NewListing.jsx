import { useNavigate } from 'react-router-dom'
import { api } from '../api/index.js'
import { useAuth } from '../lib/auth.jsx'
import ListingForm from '../components/ListingForm.jsx'

// US-03 зар нэмэх, US-08 баталгаажуулаагүй бол хориглоно
export default function NewListing() {
  const { user } = useAuth()
  const navigate = useNavigate()
  if (!user.verified) {
    return <section className="narrow"><h1>Зар нэмэх</h1><p className="error">Эхлээд имэйлээ баталгаажуулна уу.</p></section>
  }
  return (
    <section className="narrow">
      <h1>Зар нэмэх</h1>
      <ListingForm submitLabel="Зар нийтлэх" onSubmit={async (form, photo) => {
        const l = await api.createListing(form, photo)
        navigate(`/listings/${l.id}`)
      }} />
    </section>
  )
}
