import { describe, it, expect } from 'vitest'
import { formatPrice, normalizeCourseCode } from '../src/lib/format.js'

describe('formatPrice', () => {
  it('үнэтэй бол төгрөгөөр харуулна', () => {
    expect(formatPrice(25000)).toBe('25,000₮')
  })
  it('үнэгүй бол Солилцоо гэж харуулна', () => {
    expect(formatPrice(0)).toBe('Солилцоо')
  })
})

describe('normalizeCourseCode', () => {
  it('зай арилгаж том үсгээр болгоно', () => {
    expect(normalizeCourseCode('acc 101')).toBe('ACC101')
  })
})
