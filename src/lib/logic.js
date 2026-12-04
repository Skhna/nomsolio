// Платформын бизнес дүрмүүд. Демо болон Supabase горим хоёулаа эндээс хэрэглэнэ.
import { normalizeCourseCode } from './format.js'

export const CONDITIONS = ['Шинэвтэр', 'Сайн', 'Дунд', 'Муу']
export const REPORT_REASONS = ['Хуурамч зар', 'Буруу мэдээлэл', 'Зохисгүй агуулга', 'Бусад']
export const REPORT_HIDE_THRESHOLD = 3
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024

// US-03: зарын талбаруудыг шалгана. Алдаатай талбаруудыг { талбар: мэдэгдэл } хэлбэрээр буцаана.
export function validateListing(input) {
  const errors = {}
  if (!input.title || input.title.trim().length < 2) errors.title = 'Номын нэрийг оруулна уу'
  if (!input.course_code || !input.course_code.trim()) errors.course_code = 'Хичээлийн кодыг оруулна уу'
  if (!CONDITIONS.includes(input.condition)) errors.condition = 'Номын төлөвийг сонгоно уу'
  if (!input.exchange) {
    const price = Number(input.price)
    if (!input.price || Number.isNaN(price) || price <= 0) errors.price = 'Үнийг оруулна уу, эсвэл «Солилцоно»-г сонгоно уу'
  }
  return errors
}

// US-04: зөвхөн 5MB-аас ихгүй JPG/PNG зураг зөвшөөрнө.
export function validatePhoto(file) {
  if (!file) return null
  if (!['image/jpeg', 'image/png'].includes(file.type)) return 'Зөвхөн JPG эсвэл PNG зураг оруулна уу'
  if (file.size > MAX_PHOTO_BYTES) return 'Зургийн хэмжээ 5MB-аас ихгүй байх ёстой'
  return null
}

// US-05, US-06, US-14: идэвхтэй зарыг шинэ нь эхэндээ байхаар эрэмбэлж, хайлт, шүүлтүүрээр шүүнэ.
export function filterListings(listings, { query = '', condition = '', mode = '', maxPrice = '' } = {}) {
  const q = query.trim().toLowerCase()
  const qCode = normalizeCourseCode(query)
  return listings
    .filter((l) => l.status === 'active')
    .filter((l) => {
      if (!q) return true
      return l.title.toLowerCase().includes(q) || normalizeCourseCode(l.course_code).includes(qCode)
    })
    .filter((l) => !condition || l.condition === condition)
    .filter((l) => {
      if (mode === 'exchange') return l.price == null
      if (mode === 'sale') return l.price != null
      return true
    })
    .filter((l) => !maxPrice || (l.price != null && l.price <= Number(maxPrice)))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

// US-09: хүсэлт илгээж болох эсэхийг шалгана.
export function requestBlockReason({ user, listing, existingRequests }) {
  if (!user) return 'Хүсэлт илгээхийн тулд нэвтэрнэ үү'
  if (listing.seller_id === user.id) return 'own'
  if (listing.status !== 'active') return 'Энэ зар идэвхгүй байна'
  if (existingRequests.some((r) => r.listing_id === listing.id && r.buyer_id === user.id)) {
    return 'Та энэ зарт аль хэдийн хүсэлт илгээсэн байна'
  }
  return null
}

// US-13: өөр өөр хэрэглэгчээс ирсэн мэдэгдлийн тоо босгонд хүрвэл зар нуугдана.
export function shouldHideListing(reports, listingId) {
  const reporters = new Set(reports.filter((r) => r.listing_id === listingId).map((r) => r.reporter_id))
  return reporters.size >= REPORT_HIDE_THRESHOLD
}

export const REQUEST_STATUS_LABEL = {
  pending: 'Хүлээгдэж буй',
  accepted: 'Зөвшөөрсөн',
  rejected: 'Татгалзсан',
}
