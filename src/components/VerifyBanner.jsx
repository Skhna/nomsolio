import { api } from '../api/index.js'
import { useAuth } from '../lib/auth.jsx'

// US-08: имэйлээ баталгаажуулаагүй хэрэглэгчид сануулга харуулна.
export default function VerifyBanner() {
  const { user, refresh } = useAuth()
  if (!user || user.verified) return null
  return (
    <div className="banner" role="status">
      <strong>Имэйлээ баталгаажуулна уу.</strong>{' '}
      {api.mode === 'demo' ? (
        <>
          Демо горимд имэйл илгээгдэхгүй тул доорх товчоор баталгаажуулна.{' '}
          <button className="btn small" onClick={async () => { await api.verifyEmail(); refresh() }}>
            Имэйл баталгаажуулах
          </button>
        </>
      ) : (
        <>{user.email} хаяг руу илгээсэн холбоос дээр дарж баталгаажуулаад хуудсаа дахин ачаална уу.</>
      )}
    </div>
  )
}
