import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { addNote, deleteNote, getCategory, reset, searchNotes, migrate } from './db'
import { categorySchema, noteBodySchema, validate } from './schemas'

const app = express()
app.use(cors({ origin: '*' }))
app.use(express.json())

try { migrate() } catch {}

app.get('/api/categories/:category/notes', async (req, res) => {
  const category = validate(categorySchema, req.params.category)
  if (!category) return res.status(400).json({ error: 'categoria invalida' })
  const data = await getCategory(category)
  if (!data) return res.status(404).json({ error: 'categoria no encontrada' })
  res.json({ category: data.category, notes: data.notes })
})

app.post('/api/categories/:category/notes', async (req, res) => {
  const category = validate(categorySchema, req.params.category)
  if (!category) return res.status(400).json({ error: 'categoria invalida' })
  const body = validate(noteBodySchema, req.body)
  if (!body) return res.status(400).json({ error: 'cuerpo invalido' })
  const entry = await addNote(category, body.title, body.text)
  res.status(201).json(entry)
})

app.delete('/api/categories/:category/notes/:entryId', async (req, res) => {
  const category = validate(categorySchema, req.params.category)
  const entryId = validate(categorySchema, req.params.entryId)
  if (!category || !entryId) return res.status(400).json({ error: 'parametros invalidos' })
  const data = await getCategory(category)
  if (!data) return res.status(404).json({ error: 'categoria no encontrada' })
  const deleted = await deleteNote(category, entryId)
  if (!deleted) return res.status(404).json({ error: 'entrada no encontrada' })
  res.status(204).end()
})

app.delete('/api/test/reset', async (req, res) => {
  await reset()
  res.status(204).end()
})

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true })
})

app.get('/', (_req, res) => {
  res.status(200).json({ service: 'backend', status: 'ready' })
})

app.get('/api/notes', async (req, res) => {
  const q = (req.query.q as string) || ''
  if (!q.trim()) return res.json({ notes: [] })
  const notes = await searchNotes(q.trim())
  res.json({ notes })
})

const port = process.env.PORT || 3000
app.listen(port, () => {})
