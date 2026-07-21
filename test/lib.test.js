import { describe, it, expect, vi } from 'vitest'
import {
  memberCountLabel,
  statusClass,
  emptyStatusMessage,
  formatDate,
  fetchMembers,
  insertMember,
} from '../lib.js'

describe('memberCountLabel', () => {
  it('returns "0명" for an empty list', () => {
    expect(memberCountLabel([])).toBe('0명')
  })

  it('reflects the number of rows', () => {
    expect(memberCountLabel([{}, {}, {}])).toBe('3명')
  })
})

describe('statusClass', () => {
  it('maps "ok" to the ok modifier', () => {
    expect(statusClass('ok')).toBe('status status--ok')
  })

  it('maps "bad" to the bad modifier', () => {
    expect(statusClass('bad')).toBe('status status--bad')
  })

  it('treats any non-"ok" value as bad', () => {
    expect(statusClass('wait')).toBe('status status--bad')
    expect(statusClass(undefined)).toBe('status status--bad')
  })
})

describe('emptyStatusMessage', () => {
  it('shows the empty hint when there are no rows', () => {
    expect(emptyStatusMessage([])).toContain('아직 데이터 없음')
  })

  it('shows a plain success message when rows exist', () => {
    expect(emptyStatusMessage([{ name: 'a' }])).toBe('연결 성공')
  })
})

describe('formatDate', () => {
  it('formats an ISO string in the ko-KR locale', () => {
    const out = formatDate('2024-03-05T09:07:00Z')
    // Locale output can vary by timezone, so assert on stable structure.
    expect(typeof out).toBe('string')
    expect(out.length).toBeGreaterThan(0)
    // Should contain digits for month/day/time.
    expect(out).toMatch(/\d/)
  })

  it('produces a deterministic value for a fixed UTC instant', () => {
    const iso = '2024-12-25T15:30:00.000Z'
    // formatDate delegates to Date#toLocaleString with the same options.
    const expected = new Date(iso).toLocaleString('ko-KR', {
      month: 'numeric',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
    expect(formatDate(iso)).toBe(expected)
  })
})

describe('fetchMembers', () => {
  it('queries members ordered by created_at descending', async () => {
    const order = vi.fn().mockResolvedValue({ data: [{ name: 'a' }], error: null })
    const select = vi.fn().mockReturnValue({ order })
    const from = vi.fn().mockReturnValue({ select })
    const supabase = { from }

    const result = await fetchMembers(supabase)

    expect(from).toHaveBeenCalledWith('members')
    expect(select).toHaveBeenCalledWith('*')
    expect(order).toHaveBeenCalledWith('created_at', { ascending: false })
    expect(result).toEqual({ data: [{ name: 'a' }], error: null })
  })

  it('passes through an error result', async () => {
    const order = vi.fn().mockResolvedValue({ data: null, error: { message: 'nope' } })
    const supabase = { from: () => ({ select: () => ({ order }) }) }

    const result = await fetchMembers(supabase)

    expect(result.error).toEqual({ message: 'nope' })
  })
})

describe('insertMember', () => {
  it('inserts the name and reports success', async () => {
    const insert = vi.fn().mockResolvedValue({ error: null })
    const from = vi.fn().mockReturnValue({ insert })
    const supabase = { from }

    const result = await insertMember(supabase, '홍길동')

    expect(from).toHaveBeenCalledWith('members')
    expect(insert).toHaveBeenCalledWith({ name: '홍길동' })
    expect(result).toEqual({ ok: true })
  })

  it('reports the error message on failure', async () => {
    const insert = vi.fn().mockResolvedValue({ error: { message: 'RLS blocked' } })
    const supabase = { from: () => ({ insert }) }

    const result = await insertMember(supabase, 'x')

    expect(result).toEqual({ ok: false, error: 'RLS blocked' })
  })
})
