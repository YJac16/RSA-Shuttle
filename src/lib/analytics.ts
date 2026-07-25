import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { readJson, writeJson } from '@/lib/storage'

type Meta = Record<string, string | number | boolean | null | undefined>

/** Privacy-light funnel events (local + optional Supabase). */
export function trackEvent(eventName: string, meta: Meta = {}) {
  try {
    const local = readJson<{ name: string; meta: Meta; at: string }[]>('analytics') ?? []
    local.push({ name: eventName, meta, at: new Date().toISOString() })
    writeJson('analytics', local.slice(-200))
  } catch {
    // ignore
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('rsa-analytics', { detail: { eventName, meta } }))
  }

  if (isSupabaseConfigured) {
    void supabase.from('analytics_events').insert({
      event_name: eventName,
      meta,
    })
  }
}
