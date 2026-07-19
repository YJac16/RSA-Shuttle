import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, isFriday, isSunday, isBefore, startOfDay } from 'date-fns'
import type { Direction } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return `R${amount.toLocaleString('en-ZA')}`
}

export function formatTripDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'EEEE, d MMMM yyyy')
}

export function formatShortDate(date: string | Date): string {
  const d = typeof date === 'string' ? parseISO(date) : date
  return format(d, 'dd MMM yyyy')
}

export function directionLabel(direction: Direction): string {
  return direction === 'ct_to_ec'
    ? 'Cape Town → Eastern Cape'
    : 'Eastern Cape → Cape Town'
}

export function directionShort(direction: Direction): string {
  return direction === 'ct_to_ec' ? 'CT → EC' : 'EC → CT'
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
