import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, isFriday, isSunday, isBefore, startOfDay } from 'date-fns'
import { af, enZA } from 'date-fns/locale'
import type { Direction } from '@/types'
import type { Locale } from '@/i18n/types'
import { POINT_I18N_KEY } from '@/lib/constants'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number, locale: Locale = 'en'): string {
  const tag = locale === 'af' ? 'af-ZA' : locale === 'xh' ? 'en-ZA' : 'en-ZA'
  return `R${amount.toLocaleString(tag)}`
}

function dateFnsLocale(locale: Locale) {
  if (locale === 'af') return af
  return enZA
}

export function formatTripDate(date: string | Date, locale: Locale = 'en'): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'EEEE, d MMMM yyyy', { locale: dateFnsLocale(locale) })
}

export function formatShortDate(date: string | Date, locale: Locale = 'en'): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'dd MMM yyyy', { locale: dateFnsLocale(locale) })
}

export function directionLabel(
  direction: Direction,
  t?: (key: string) => string,
): string {
  if (t) return t(`direction.${direction}`)
  return direction === 'ct_to_ec'
    ? 'Cape Town → Eastern Cape'
    : 'Eastern Cape → Cape Town'
}

export function directionShort(
  direction: Direction,
  t?: (key: string) => string,
): string {
  if (t) return t(`direction.short.${direction}`)
  return direction === 'ct_to_ec' ? 'CT → EC' : 'EC → CT'
}

export function translatePoint(value: string, t: (key: string) => string): string {
  const key = POINT_I18N_KEY[value]
  return key ? t(key) : value
}

export function statusLabel(status: string, t: (key: string) => string): string {
  const key = `status.${status}`
  const translated = t(key)
  return translated === key ? status : translated
}

export function isValidTravelDate(date: Date, direction: Direction): boolean {
  const today = startOfDay(new Date())
  if (isBefore(startOfDay(date), today)) return false
  if (direction === 'ct_to_ec') return isFriday(date)
  return isSunday(date)
}

export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return
  const headers = Object.keys(rows[0])
  const escape = (v: unknown) => {
    const s = String(v ?? '')
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? `"${s.replace(/"/g, '""')}"`
      : s
  }
  const csv = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(',')),
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
