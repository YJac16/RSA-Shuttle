/** South African phone + ID soft validation */

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '')
}

/** Normalize to +27XXXXXXXXX when possible */
export function normalizeSaPhone(input: string): string {
  const d = digitsOnly(input)
  if (!d) return input.trim()
  if (d.startsWith('27') && d.length === 11) return `+${d}`
  if (d.startsWith('0') && d.length === 10) return `+27${d.slice(1)}`
  if (d.length === 9 && /^[6-8]/.test(d)) return `+27${d}`
  if (input.trim().startsWith('+') && d.length >= 10) return `+${d}`
  return input.trim()
}

export function isValidSaMobile(input: string): boolean {
  const n = normalizeSaPhone(input)
  const d = digitsOnly(n)
  // +27 followed by 9 digits starting 6–8
  if (d.startsWith('27') && d.length === 11) {
    return /^27[6-8]\d{8}$/.test(d)
  }
  // Allow international non-SA numbers lightly (10–15 digits)
  return d.length >= 10 && d.length <= 15
}

export function phoneLast4(input: string): string {
  const d = digitsOnly(input)
  return d.slice(-4)
}

/** Soft SA ID check: 13 digits + Luhn; passports (6–12 alphanumeric) allowed */
export function isValidIdOrPassport(input: string): boolean {
  const v = input.trim()
  if (!v) return false
  if (/^\d{13}$/.test(v)) return luhnCheck(v)
  return /^[A-Za-z0-9]{6,12}$/.test(v)
}

function luhnCheck(id: string): boolean {
  let sum = 0
  for (let i = 0; i < 13; i++) {
    let n = Number(id[i])
    if (i % 2 === 1) {
      n *= 2
      if (n > 9) n -= 9
    }
    sum += n
  }
  return sum % 10 === 0
}

export function validationMessagePhone(input: string): string | null {
  if (!input.trim()) return 'Phone number is required'
  if (!isValidSaMobile(input)) return 'Enter a valid SA mobile (e.g. 082 123 4567)'
  return null
}

export function validationMessageId(input: string): string | null {
  if (!input.trim()) return 'ID or passport is required'
  if (!isValidIdOrPassport(input)) {
    return 'Enter a 13-digit SA ID or a valid passport number'
  }
  return null
}
