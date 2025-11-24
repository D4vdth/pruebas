import React, { useEffect, useState } from 'react'

function apiBase() {
  const v = (import.meta as any).env.VITE_API_URL
  return v || 'http://localhost:3000'
}

export default function App() {
  const [category, setCategory] = useState('')
  const [text, setText] = useState('')
  const [title, setTitle] = useState('')
  const [query, setQuery] = useState('')
  const [items, setItems] = useState<any[]>([])
  const [error, setError] = useState('')
  const base = apiBase()

  function search() {
    const q = query.trim()
    if (!q) { setItems([]); setError(''); return }
    fetch(`${base}/api/notes?q=${encodeURIComponent(q)}`)
      .then(async r => {
        if (r.ok) {
          const x = await r.json()
          setItems(x.notes || [])
          setError('')
        } else {
          setItems([])
          setError('No se pudo buscar')
        }
      })
      .catch(() => setError('Conexión fallida'))
  }

  function add() {
    fetch(`${base}/api/categories/${category}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, text })
    })
      .then(r => {
        if (!r.ok) throw new Error('error')
        setText('')
        setTitle('')
        setError('')
        search()
      })
      .catch(() => setError('No se pudo guardar'))
  }

  function remove(id: string) {
    fetch(`${base}/api/categories/${category}/notes/${id}`, { method: 'DELETE' }).then(() => load())
  }

  useEffect(() => {
  }, [])

  return (
    <div className="container">
      <div className="header">
        <h2>Notas personales</h2>
        <p>Escribe lo que quieras guardar y búscalo por categoría, título o texto.</p>
      </div>
      <div className="row">
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar por categoría, título o texto" />
        <button onClick={search} disabled={!query.trim()}>Buscar</button>
      </div>
      <div className="row mt">
        <input value={category} onChange={e => setCategory(e.target.value)} placeholder="Categoría" />
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Título" />
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Escribe una nota" />
        <button onClick={add} disabled={!category.trim() || !title.trim() || !text.trim()}>Agregar nota</button>
      </div>
      {error && <div className="empty">{error}</div>}
      <ul className="mt">
        {items.length === 0 && <div className="empty">Sin resultados</div>}
        {items.map(x => (
          <li key={x.id}>
            <span><b>[{x.category}] {x.title}</b>: {x.text}</span>
            <button onClick={() => remove(x.id)}>Borrar</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
