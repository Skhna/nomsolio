import { describe, it, expect } from 'vitest'
import { validateListing, validatePhoto, filterListings, requestBlockReason, shouldHideListing } from '../src/lib/logic.js'

const L = (o) => ({ id: 'x', title: 'Ном', course_code: 'ACC101', condition: 'Сайн', price: 20000, status: 'active', created_at: '2026-12-01', seller_id: 's', ...o })

describe('US-03 validateListing', () => {
  it('бүрэн бөглөсөн зарыг зөвшөөрнө', () => {
    expect(validateListing({ title: 'Санхүү', course_code: 'FIN201', condition: 'Сайн', price: '15000' })).toEqual({})
  })
  it('дутуу талбарыг заана', () => {
    const e = validateListing({ title: '', course_code: '', condition: '' })
    expect(Object.keys(e).sort()).toEqual(['condition', 'course_code', 'price', 'title'])
  })
  it('солилцох бол үнэ шаардахгүй', () => {
    expect(validateListing({ title: 'Ном', course_code: 'A1', condition: 'Дунд', exchange: true })).toEqual({})
  })
})

describe('US-04 validatePhoto', () => {
  it('5MB-аас их зургийг татгалзана', () => {
    expect(validatePhoto({ type: 'image/png', size: 6 * 1024 * 1024 })).toMatch(/5MB/)
  })
  it('PDF файлыг татгалзана', () => {
    expect(validatePhoto({ type: 'application/pdf', size: 100 })).toMatch(/JPG/)
  })
  it('жижиг JPG-г зөвшөөрнө', () => {
    expect(validatePhoto({ type: 'image/jpeg', size: 1000 })).toBeNull()
  })
})

describe('US-05/06/14 filterListings', () => {
  const list = [
    L({ id: '1', course_code: 'ACC101', created_at: '2026-12-01' }),
    L({ id: '2', course_code: 'acc 101', created_at: '2026-12-03', price: null, condition: 'Шинэвтэр' }),
    L({ id: '3', course_code: 'MGT202', title: 'Менежмент', created_at: '2026-12-02' }),
    L({ id: '4', status: 'sold' }),
  ]
  it('зарагдсан зарыг харуулахгүй, шинэ нь эхэндээ', () => {
    expect(filterListings(list).map((l) => l.id)).toEqual(['2', '3', '1'])
  })
  it('хичээлийн кодоор том жижиг үсэг ялгахгүй хайна', () => {
    expect(filterListings(list, { query: 'acc101' }).map((l) => l.id)).toEqual(['2', '1'])
  })
  it('номын нэрээр хайна', () => {
    expect(filterListings(list, { query: 'менеж' }).map((l) => l.id)).toEqual(['3'])
  })
  it('төлөв ба солилцоогоор шүүнэ', () => {
    expect(filterListings(list, { condition: 'Шинэвтэр', mode: 'exchange' }).map((l) => l.id)).toEqual(['2'])
  })
})

describe('US-09 requestBlockReason', () => {
  const listing = L({ id: 'l1', seller_id: 'seller' })
  it('өөрийн зарт хүсэлт илгээхгүй', () => {
    expect(requestBlockReason({ user: { id: 'seller' }, listing, existingRequests: [] })).toBe('own')
  })
  it('давхар хүсэлт илгээхгүй', () => {
    const existingRequests = [{ listing_id: 'l1', buyer_id: 'b' }]
    expect(requestBlockReason({ user: { id: 'b' }, listing, existingRequests })).toMatch(/аль хэдийн/)
  })
  it('бусад тохиолдолд зөвшөөрнө', () => {
    expect(requestBlockReason({ user: { id: 'b' }, listing, existingRequests: [] })).toBeNull()
  })
})

describe('US-13 shouldHideListing', () => {
  it('3 өөр хэрэглэгч мэдэгдвэл нуугдана', () => {
    const r = ['a', 'b', 'c'].map((u) => ({ listing_id: 'l', reporter_id: u }))
    expect(shouldHideListing(r, 'l')).toBe(true)
  })
  it('нэг хэрэглэгч олон удаа мэдэгдвэл тооцохгүй', () => {
    const r = ['a', 'a', 'a'].map((u) => ({ listing_id: 'l', reporter_id: u }))
    expect(shouldHideListing(r, 'l')).toBe(false)
  })
})
