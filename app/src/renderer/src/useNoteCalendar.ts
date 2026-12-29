import { useCallback, useEffect, useState } from 'react'
import type { Meeting, TurcopolesApi } from '../../shared/types'

type CalendarList = Awaited<ReturnType<TurcopolesApi['calendar']['list']>>
export type NoteCalendar = { key: string; result: Awaited<ReturnType<TurcopolesApi['calendar']['day']>>; colors: Record<string, string> }
let calendars: Promise<CalendarList> | undefined
let watching = false

function calendarList() {
  if (!watching) {
    watching = true
    const invalidate = () => { calendars = undefined }
    window.turcopoles.calendar.onChange(invalidate)
    window.addEventListener('focus', invalidate)
  }
  if (!calendars) {
    const read = window.turcopoles.calendar.list()
    calendars = read
    void read.then(value => { if (value.status !== 'granted' && calendars === read) calendars = undefined }, () => { if (calendars === read) calendars = undefined })
  }
  return calendars
}

/** Read the linked event while the note is visible, before its date popover opens. */
export function useNoteCalendar(m: Meeting) {
  const [details, setDetails] = useState<NoteCalendar>()
  const [revision, setRevision] = useState(0)
  const refresh = useCallback(() => setRevision(n => n + 1), [])
  const at = m.eventStartedAt ?? m.startedAt
  const key = `${m.id}/${m.eventId}/${at}`
  const enabled = window.turcopoles.capabilities.calendar && !!m.eventId
  useEffect(() => {
    if (!enabled) return
    let active = true
    void Promise.all([
      window.turcopoles.calendar.day(at, 'link-event').catch(() => ({ status: 'error' as const, events: [] })),
      calendarList().catch(() => null),
    ]).then(([result, list]) => {
      if (active) setDetails({ key, result, colors: Object.fromEntries((list?.calendars ?? []).filter(c => /^#[0-9a-f]{6}$/i.test(c.color ?? '')).map(c => [c.id, c.color!])) })
    })
    const off = window.turcopoles.calendar.onChange(refresh)
    const offEvents = window.turcopoles.calendar.onEventsChange(refresh)
    window.addEventListener('focus', refresh)
    return () => { active = false; off(); offEvents(); window.removeEventListener('focus', refresh) }
  }, [enabled, key, at, revision, refresh])
  return { details: enabled && details?.key === key ? details : undefined, refresh }
}
