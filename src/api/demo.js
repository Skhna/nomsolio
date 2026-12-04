// Демо горим: бүх өгөгдлийг браузерын localStorage-д хадгална.
// Supabase тохируулаагүй үед (жишээ нь хичээлийн демо, usability тест) ашиглана.
import { shouldHideListing } from '../lib/logic.js'

const KEY = 'nomsolio_demo_v1'
const listeners = new Set()

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* хадгалалт хаалттай байж болно */ }
  return { users: [], listings: [], requests: [], reports: [], session: null }
}
function save(db) {
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch {
    throw new Error('Браузерын санах ой дүүрсэн байна. Жижиг зураг оруулна уу.')
  }
}
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()))
const now = () => new Date().toISOString()

async function hash(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
}
const publicUser = (u) => u && ({ id: u.id, email: u.email, full_name: u.full_name, verified: u.verified })
const sellerName = (db, id) => db.users.find((u) => u.id === id)?.full_name ?? 'Тодорхойгүй'
const notify = () => listeners.forEach((fn) => fn())
function requireUser(db) {
  const u = db.users.find((x) => x.id === db.session)
  if (!u) throw new Error('Нэвтэрнэ үү')
  return u
}

// Зургийг 900px хүртэл жижигрүүлж, JPEG data URL болгоно (localStorage-д багтаахын тулд).
async function photoToDataUrl(file) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 900 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  return canvas.toDataURL('image/jpeg', 0.75)
}

export const demoApi = {
  mode: 'demo',
  onAuthChange(fn) { listeners.add(fn); return () => listeners.delete(fn) },

  async currentUser() {
    const db = load()
    return publicUser(db.users.find((u) => u.id === db.session))
  },

  async register({ full_name, email, password, phone }) {
    const db = load()
    const e = email.trim().toLowerCase()
    if (db.users.some((u) => u.email === e)) throw new Error('Энэ имэйлээр бүртгэл үүссэн байна')
    if (password.length < 6) throw new Error('Нууц үг 6-аас доошгүй тэмдэгттэй байна')
    const user = { id: uid(), email: e, full_name: full_name.trim(), phone: phone.trim(), verified: false, password: await hash(password), created_at: now() }
    db.users.push(user)
    db.session = user.id
    save(db); notify()
    return publicUser(user)
  },

  // Демо горимд имэйл илгээх боломжгүй тул баталгаажуулах холбоосыг дэлгэц дээр шууд харуулна.
  async verifyEmail() {
    const db = load()
    const u = requireUser(db)
    u.verified = true
    save(db); notify()
  },

  async login({ email, password }) {
    const db = load()
    const u = db.users.find((x) => x.email === email.trim().toLowerCase())
    if (!u || u.password !== (await hash(password))) throw new Error('Имэйл эсвэл нууц үг буруу байна')
    db.session = u.id
    save(db); notify()
    return publicUser(u)
  },

  async logout() {
    const db = load()
    db.session = null
    save(db); notify()
  },

  async listListings() {
    const db = load()
    return db.listings.map((l) => ({ ...l, seller_name: sellerName(db, l.seller_id) }))
  },

  async getListing(id) {
    const db = load()
    const l = db.listings.find((x) => x.id === id)
    if (!l) return null
    if (l.status === 'hidden' && l.seller_id !== db.session) return null
    return { ...l, seller_name: sellerName(db, l.seller_id) }
  },

  async myListings() {
    const db = load()
    const u = requireUser(db)
    return db.listings.filter((l) => l.seller_id === u.id).sort((a, b) => b.created_at.localeCompare(a.created_at))
  },

  async createListing(input, photoFile) {
    const db = load()
    const u = requireUser(db)
    if (!u.verified) throw new Error('Эхлээд имэйлээ баталгаажуулна уу')
    const listing = {
      id: uid(), seller_id: u.id, title: input.title.trim(), course_code: input.course_code.trim().toUpperCase(),
      condition: input.condition, price: input.exchange ? null : Number(input.price),
      description: input.description?.trim() ?? '', photo_url: photoFile ? await photoToDataUrl(photoFile) : null,
      status: 'active', created_at: now(),
    }
    db.listings.push(listing)
    save(db)
    return listing
  },

  async updateListing(id, patch, photoFile) {
    const db = load()
    const u = requireUser(db)
    const l = db.listings.find((x) => x.id === id)
    if (!l || l.seller_id !== u.id) throw new Error('Зөвхөн өөрийн зарыг засах боломжтой')
    if (patch.title !== undefined) l.title = patch.title.trim()
    if (patch.course_code !== undefined) l.course_code = patch.course_code.trim().toUpperCase()
    if (patch.condition !== undefined) l.condition = patch.condition
    if (patch.exchange !== undefined || patch.price !== undefined) l.price = patch.exchange ? null : Number(patch.price)
    if (patch.description !== undefined) l.description = patch.description.trim()
    if (patch.status !== undefined) l.status = patch.status
    if (photoFile) l.photo_url = await photoToDataUrl(photoFile)
    save(db)
    return l
  },

  async deleteListing(id) {
    const db = load()
    const u = requireUser(db)
    const l = db.listings.find((x) => x.id === id)
    if (!l || l.seller_id !== u.id) throw new Error('Зөвхөн өөрийн зарыг устгах боломжтой')
    db.listings = db.listings.filter((x) => x.id !== id)
    db.requests = db.requests.filter((r) => r.listing_id !== id)
    save(db)
  },

  async myRequests() {
    const db = load()
    const u = requireUser(db)
    const enrich = (r) => {
      const l = db.listings.find((x) => x.id === r.listing_id)
      const seller = db.users.find((x) => x.id === r.seller_id)
      return {
        ...r,
        listing_title: l?.title ?? '(устгагдсан зар)',
        buyer_name: sellerName(db, r.buyer_id),
        seller_name: seller?.full_name,
        // Утасны дугаарыг зөвхөн хүсэлт зөвшөөрөгдсөний дараа харуулна.
        seller_contact: r.status === 'accepted' ? { phone: seller?.phone, email: seller?.email } : null,
      }
    }
    return {
      incoming: db.requests.filter((r) => r.seller_id === u.id).map(enrich),
      outgoing: db.requests.filter((r) => r.buyer_id === u.id).map(enrich),
    }
  },

  async allMyRequestKeys() {
    const db = load()
    return db.requests.filter((r) => r.buyer_id === db.session).map((r) => ({ listing_id: r.listing_id, buyer_id: r.buyer_id }))
  },

  async sendRequest(listingId, { type, message }) {
    const db = load()
    const u = requireUser(db)
    const l = db.listings.find((x) => x.id === listingId)
    if (!l || l.status !== 'active') throw new Error('Энэ зар идэвхгүй байна')
    if (l.seller_id === u.id) throw new Error('Өөрийн зарт хүсэлт илгээх боломжгүй')
    if (db.requests.some((r) => r.listing_id === listingId && r.buyer_id === u.id)) throw new Error('Та энэ зарт аль хэдийн хүсэлт илгээсэн байна')
    const req = { id: uid(), listing_id: listingId, buyer_id: u.id, seller_id: l.seller_id, type, message: message.trim(), status: 'pending', created_at: now() }
    db.requests.push(req)
    save(db)
    return req
  },

  async respondRequest(id, status) {
    const db = load()
    const u = requireUser(db)
    const r = db.requests.find((x) => x.id === id)
    if (!r || r.seller_id !== u.id) throw new Error('Энэ хүсэлтэд хариулах эрхгүй байна')
    r.status = status
    save(db)
  },

  // Usability тестэд зориулж жишээ зар, зарагчдыг нэмнэ (зөвхөн демо горимд).
  async seedSamples() {
    const db = load()
    const sellers = [
      { full_name: 'Номин', email: 'nomin@demo.mn', phone: '99001122' },
      { full_name: 'Тэмүүлэн', email: 'temuulen@demo.mn', phone: '88112233' },
      { full_name: 'Анужин', email: 'anujin@demo.mn', phone: '95223344' },
    ].map((x) => db.users.find((u) => u.email === x.email) ?? (db.users.push({ ...x, id: uid(), verified: true, password: '', created_at: now() }), db.users.at(-1)))
    const samples = [
      ['Санхүүгийн нягтлан бодох бүртгэл', 'ACC101', 'Сайн', 25000, 'Тэмдэглэлгүй, хавтас нь бага зэрэг элэгдсэн.'],
      ['Микро эдийн засаг', 'ECON101', 'Шинэвтэр', 30000, 'Нэг л улирал хэрэглэсэн.'],
      ['Менежментийн үндэс', 'MGT202', 'Дунд', null, 'Маркетингийн номоор солилцмоор байна.'],
      ['Статистикийн онол', 'STAT201', 'Сайн', 20000, ''],
      ['Маркетингийн үндэс', 'MKT201', 'Шинэвтэр', null, 'Санхүүгийн номоор солилцоно.'],
      ['Бизнесийн англи хэл', 'ENG105', 'Муу', 8000, 'Зарим хуудсанд харандаагаар тэмдэглэсэн.'],
    ]
    samples.forEach(([title, course_code, condition, price, description], i) => {
      db.listings.push({ id: uid(), seller_id: sellers[i % 3].id, title, course_code, condition, price, description, photo_url: null, status: 'active', created_at: new Date(Date.now() - (i + 1) * 3600e3).toISOString() })
    })
    save(db)
  },

  async reportListing(listingId, reason) {
    const db = load()
    const u = requireUser(db)
    if (db.reports.some((r) => r.listing_id === listingId && r.reporter_id === u.id)) throw new Error('Та энэ зарыг өмнө нь мэдэгдсэн байна')
    db.reports.push({ id: uid(), listing_id: listingId, reporter_id: u.id, reason, created_at: now() })
    const l = db.listings.find((x) => x.id === listingId)
    if (l && shouldHideListing(db.reports, listingId)) l.status = 'hidden'
    save(db)
  },
}
