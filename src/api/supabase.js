// Supabase горим: бодит олон хэрэглэгчтэй орчин. supabase/schema.sql-ийг урьдчилан ажиллуулсан байх ёстой.
import { supabase } from '../lib/supabase.js'

const BUCKET = 'listing-photos'

function check({ data, error }) {
  if (error) throw new Error(translate(error.message))
  return data
}
function translate(msg) {
  if (/already registered/i.test(msg)) return 'Энэ имэйлээр бүртгэл үүссэн байна'
  if (/Invalid login/i.test(msg)) return 'Имэйл эсвэл нууц үг буруу байна'
  if (/Email not confirmed/i.test(msg)) return 'Эхлээд имэйлээ баталгаажуулна уу'
  if (/duplicate key.*requests/i.test(msg)) return 'Та энэ зарт аль хэдийн хүсэлт илгээсэн байна'
  if (/duplicate key.*reports/i.test(msg)) return 'Та энэ зарыг өмнө нь мэдэгдсэн байна'
  return msg
}
const toUser = (u) => u && ({ id: u.id, email: u.email, full_name: u.user_metadata?.full_name ?? u.email, verified: !!u.email_confirmed_at })
const withSeller = (l) => ({ ...l, seller_name: l.profiles?.full_name ?? 'Тодорхойгүй', profiles: undefined })

async function uploadPhoto(userId, file) {
  const path = `${userId}/${Date.now()}-${file.name.replace(/[^\w.]/g, '_')}`
  check(await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type }))
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
async function me() {
  const { data } = await supabase.auth.getUser()
  if (!data.user) throw new Error('Нэвтэрнэ үү')
  return data.user
}

export const supabaseApi = {
  mode: 'supabase',
  onAuthChange(fn) {
    const { data } = supabase.auth.onAuthStateChange(() => fn())
    return () => data.subscription.unsubscribe()
  },

  async currentUser() {
    const { data } = await supabase.auth.getUser()
    return toUser(data.user)
  },

  async register({ full_name, email, password, phone }) {
    const data = check(await supabase.auth.signUp({
      email, password,
      options: { data: { full_name, phone }, emailRedirectTo: window.location.origin },
    }))
    return toUser(data.user)
  },

  async verifyEmail() { /* Supabase өөрөө баталгаажуулах имэйл илгээнэ */ },

  async login({ email, password }) {
    return toUser(check(await supabase.auth.signInWithPassword({ email, password })).user)
  },

  async logout() { await supabase.auth.signOut() },

  async listListings() {
    return check(await supabase.from('listings').select('*, profiles(full_name)').eq('status', 'active')).map(withSeller)
  },

  async getListing(id) {
    const data = check(await supabase.from('listings').select('*, profiles(full_name)').eq('id', id).maybeSingle())
    return data && withSeller(data)
  },

  async myListings() {
    const u = await me()
    return check(await supabase.from('listings').select('*').eq('seller_id', u.id).order('created_at', { ascending: false }))
  },

  async createListing(input, photoFile) {
    const u = await me()
    if (!u.email_confirmed_at) throw new Error('Эхлээд имэйлээ баталгаажуулна уу')
    const row = {
      seller_id: u.id, title: input.title.trim(), course_code: input.course_code.trim().toUpperCase(),
      condition: input.condition, price: input.exchange ? null : Number(input.price),
      description: input.description?.trim() ?? '',
      photo_url: photoFile ? await uploadPhoto(u.id, photoFile) : null,
    }
    return check(await supabase.from('listings').insert(row).select().single())
  },

  async updateListing(id, patch, photoFile) {
    const u = await me()
    const row = {}
    if (patch.title !== undefined) row.title = patch.title.trim()
    if (patch.course_code !== undefined) row.course_code = patch.course_code.trim().toUpperCase()
    if (patch.condition !== undefined) row.condition = patch.condition
    if (patch.exchange !== undefined || patch.price !== undefined) row.price = patch.exchange ? null : Number(patch.price)
    if (patch.description !== undefined) row.description = patch.description.trim()
    if (patch.status !== undefined) row.status = patch.status
    if (photoFile) row.photo_url = await uploadPhoto(u.id, photoFile)
    return check(await supabase.from('listings').update(row).eq('id', id).select().single())
  },

  async deleteListing(id) {
    check(await supabase.from('listings').delete().eq('id', id))
  },

  async myRequests() {
    const u = await me()
    const rows = check(await supabase.from('requests')
      .select('*, listings(title), buyer:profiles!requests_buyer_id_fkey(full_name), seller:profiles!requests_seller_id_fkey(full_name)')
      .or(`buyer_id.eq.${u.id},seller_id.eq.${u.id}`)
      .order('created_at', { ascending: false }))
    const accepted = rows.filter((r) => r.buyer_id === u.id && r.status === 'accepted').map((r) => r.seller_id)
    const contacts = accepted.length
      ? check(await supabase.from('contacts').select('user_id, phone, email').in('user_id', accepted))
      : []
    const enrich = (r) => ({
      ...r,
      listing_title: r.listings?.title ?? '(устгагдсан зар)',
      buyer_name: r.buyer?.full_name, seller_name: r.seller?.full_name,
      seller_contact: contacts.find((c) => c.user_id === r.seller_id) ?? null,
    })
    return {
      incoming: rows.filter((r) => r.seller_id === u.id).map(enrich),
      outgoing: rows.filter((r) => r.buyer_id === u.id).map(enrich),
    }
  },

  async allMyRequestKeys() {
    const { data } = await supabase.auth.getUser()
    if (!data.user) return []
    return check(await supabase.from('requests').select('listing_id, buyer_id').eq('buyer_id', data.user.id))
  },

  async sendRequest(listingId, { type, message }) {
    const u = await me()
    const listing = check(await supabase.from('listings').select('seller_id').eq('id', listingId).single())
    return check(await supabase.from('requests').insert({
      listing_id: listingId, buyer_id: u.id, seller_id: listing.seller_id, type, message: message.trim(),
    }).select().single())
  },

  async respondRequest(id, status) {
    check(await supabase.from('requests').update({ status }).eq('id', id))
  },

  async reportListing(listingId, reason) {
    const u = await me()
    check(await supabase.from('reports').insert({ listing_id: listingId, reporter_id: u.id, reason }))
  },
}
