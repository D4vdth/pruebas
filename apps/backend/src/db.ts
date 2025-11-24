import { Pool } from 'pg'

type Entry = { id: string; title: string; text: string; createdAt: number }
type CategoryData = { category: string; notes: Entry[] }
type NoteWithCategory = { id: string; category: string; title: string; text: string; createdAt: number }

const databaseUrl = process.env.DATABASE_URL || ''
const usePg = databaseUrl.length > 0
const pool = usePg ? new Pool({ connectionString: databaseUrl }) : null

function makeId() {
  return Math.random().toString(36).slice(2, 8)
}

const memory = (() => {
  const categories = new Map<string, CategoryData>()
  return {
    async reset() {
      categories.clear()
    },
    async getCategory(category: string) {
      return categories.get(category) || null
    },
    async addNote(category: string, title: string, text: string) {
      let c = categories.get(category)
      if (!c) {
        c = { category, notes: [] }
        categories.set(category, c)
      }
      const e: Entry = { id: makeId(), title, text, createdAt: Date.now() }
      c.notes.unshift(e)
      return e
    },
    async deleteNote(category: string, entryId: string) {
      const c = categories.get(category)
      if (!c) return false
      const before = c.notes.length
      c.notes = c.notes.filter(x => x.id !== entryId)
      return c.notes.length < before
    },
    async search(q: string) {
      const query = q.toLowerCase()
      const out: NoteWithCategory[] = []
      for (const [cat, data] of categories) {
        for (const n of data.notes) {
          const match = cat.toLowerCase().includes(query) || n.title.toLowerCase().includes(query) || n.text.toLowerCase().includes(query)
          if (match) out.push({ id: n.id, category: cat, title: n.title, text: n.text, createdAt: n.createdAt })
        }
      }
      return out.sort((a, b) => b.createdAt - a.createdAt)
    }
  }
})()

export async function reset() {
  if (!usePg || !pool) return memory.reset()
  const c = await pool.connect()
  try {
    await c.query('TRUNCATE TABLE entries RESTART IDENTITY;')
  } finally {
    c.release()
  }
}

export async function getCategory(category: string): Promise<CategoryData | null> {
  if (!usePg || !pool) return memory.getCategory(category)
  const c = await pool.connect()
  try {
    const r = await c.query(
      'SELECT id, title, text, EXTRACT(EPOCH FROM created_at)*1000 AS createdAt FROM entries WHERE category=$1 ORDER BY created_at DESC',
      [category]
    )
    if (r.rowCount === 0) return null
    return { category, notes: r.rows.map(x => ({ id: x.id, title: x.title, text: x.text, createdAt: Math.floor(x.createdat) })) }
  } finally {
    c.release()
  }
}

export async function addNote(category: string, title: string, text: string): Promise<Entry> {
  if (!usePg || !pool) return memory.addNote(category, title, text)
  const c = await pool.connect()
  try {
    const eid = makeId()
    const r = await c.query(
      'INSERT INTO entries(id, category, title, text) VALUES($1,$2,$3,$4) RETURNING id, title, text, EXTRACT(EPOCH FROM created_at)*1000 AS createdAt',
      [eid, category, title, text]
    )
    const x = r.rows[0]
    return { id: x.id, title: x.title, text: x.text, createdAt: Math.floor(x.createdat) }
  } finally {
    c.release()
  }
}

export async function deleteNote(category: string, entryId: string): Promise<boolean> {
  if (!usePg || !pool) return memory.deleteNote(category, entryId)
  const c = await pool.connect()
  try {
    const r = await c.query('DELETE FROM entries WHERE category=$1 AND id=$2', [category, entryId])
    return (r.rowCount ?? 0) > 0
  } finally {
    c.release()
  }
}

export async function searchNotes(q: string): Promise<NoteWithCategory[]> {
  const query = q.toLowerCase()
  if (!usePg || !pool) {
    return memory.search(query)
  }
  const c = await pool.connect()
  try {
    const like = `%${q}%`
    const r = await c.query(
      'SELECT id, category, title, text, EXTRACT(EPOCH FROM created_at)*1000 AS createdAt FROM entries WHERE category ILIKE $1 OR title ILIKE $1 OR text ILIKE $1 ORDER BY created_at DESC',
      [like]
    )
    return r.rows.map(x => ({ id: x.id, category: x.category, title: x.title, text: x.text, createdAt: Math.floor(x.createdat) }))
  } finally {
    c.release()
  }
}

export async function migrate() {
  if (!usePg || !pool) return
  const c = await pool.connect()
  try {
    await c.query('ALTER TABLE entries ADD COLUMN IF NOT EXISTS category TEXT')
    await c.query('ALTER TABLE entries ADD COLUMN IF NOT EXISTS title TEXT')
  } finally {
    c.release()
  }
}
