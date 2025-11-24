const category = 'personal'

function now() {
  return Date.now()
}

describe('historial de usuario', () => {
  beforeEach(() => {
    cy.request('DELETE', '/api/test/reset')
  })

  it('categorias inexistentes en GET', () => {
    cy.request({ url: `/api/categories/${category}/notes`, failOnStatusCode: false }).then(r => {
      expect(r.status).to.eq(404)
      expect(r.body.error).to.eq('categoria no encontrada')
    })
  })

  it('flujo crear, consultar y eliminar', () => {
    cy.request('POST', `/api/categories/${category}/notes`, { title: 't1', text: 'uno' }).then(r => {
      expect(r.status).to.eq(201)
      expect(r.body.id).to.be.a('string')
      expect(r.body.title).to.eq('t1')
    })

    cy.request('GET', `/api/categories/${category}/notes`).then(r => {
      expect(r.status).to.eq(200)
      expect(r.body.category).to.eq(category)
      expect(r.body.notes).to.be.an('array')
      expect(r.body.notes.length).to.eq(1)
    })

    cy.request('POST', `/api/categories/${category}/notes`, { title: 't2', text: 'dos' }).then(r => {
      expect(r.status).to.eq(201)
    })

    cy.request('GET', `/api/categories/${category}/notes`).then(r => {
      expect(r.body.notes.length).to.eq(2)
      const entryId = r.body.notes[1].id
      return cy.request('DELETE', `/api/categories/${category}/notes/${entryId}`).then(rr => {
        expect(rr.status).to.eq(204)
      })
    })

    cy.request('GET', `/api/categories/${category}/notes`).then(r => {
      expect(r.body.notes.length).to.eq(1)
    })
  })

  it('formatos JSON y errores de entrada', () => {
    cy.request({
      method: 'POST',
      url: `/api/categories/${category}/notes`,
      body: {},
      failOnStatusCode: false
    }).then(r => {
      expect(r.status).to.eq(400)
      expect(r.body.error).to.eq('cuerpo invalido')
    })

    cy.request('POST', `/api/categories/${category}/notes`, { title: 't', text: 'x' })

    cy.request('GET', `/api/categories/${category}/notes`).then(r => {
      expect(r.status).to.eq(200)
      const h = r.body.notes
      expect(h[0]).to.have.keys(['id', 'title', 'text', 'createdAt'])
      expect(h[0].createdAt).to.be.a('number')
    })
  })

  it('errores en DELETE con categoria y entrada inexistentes', () => {
    cy.request({ method: 'DELETE', url: `/api/categories/zzz/notes/abc`, failOnStatusCode: false }).then(r => {
      expect(r.status).to.eq(404)
      expect(r.body.error).to.eq('categoria no encontrada')
    })

    cy.request('POST', `/api/categories/${category}/notes`, { title: 't', text: 'uno' })
    cy.request({ method: 'DELETE', url: `/api/categories/${category}/notes/nope`, failOnStatusCode: false }).then(r => {
      expect(r.status).to.eq(404)
      expect(r.body.error).to.eq('entrada no encontrada')
    })
  })

  it('rendimiento basico < 500ms', () => {
    const t1 = now()
    cy.request('POST', `/api/categories/${category}/notes`, { title: 't', text: 'r' }).then(r => {
      const dt = now() - t1
      expect(r.status).to.eq(201)
      expect(dt).to.be.lessThan(500)
    })

    const t2 = now()
    cy.request('GET', `/api/categories/${category}/notes`).then(r => {
      const dt = now() - t2
      expect(r.status).to.eq(200)
      expect(dt).to.be.lessThan(500)
    })
  })
})
