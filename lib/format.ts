// Pure helpers, safe to import from client components (no fs).

/** Rough reading time; Thai has no word spaces, so count characters too. */
export function readingMinutes(body: string): number {
  const text = body.replace(/```[\s\S]*?```/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  const words = (text.match(/[A-Za-z0-9]+/g) ?? []).length
  const thaiChars = (text.match(/[฀-๿]/g) ?? []).length
  return Math.max(1, Math.round(words / 230 + thaiChars / 900))
}

export const fmtDate = (iso: string, long = false) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: long ? 'long' : 'short',
    year: 'numeric',
  })
