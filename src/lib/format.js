// Үнийг монгол төгрөгөөр харуулна. 0 эсвэл хоосон бол "Солилцоо".
export function formatPrice(price) {
  if (!price) return 'Солилцоо'
  return `${Number(price).toLocaleString('en-US')}₮`
}

// Хичээлийн кодыг хайлтад зориулж жигдлэнэ: "acc 101" → "ACC101"
export function normalizeCourseCode(code = '') {
  return code.replace(/\s+/g, '').toUpperCase()
}
