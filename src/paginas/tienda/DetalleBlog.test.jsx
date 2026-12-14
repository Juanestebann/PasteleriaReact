
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router'
import '@testing-library/jest-dom/vitest'

import DetalleBlog from './DetalleBlog'
import blogs from '../../datos/blogs'

const blogPrueba = blogs[0]

afterEach(() => {
    cleanup()
})

function renderizarDetalle(id = blogPrueba.id) {
    return render(
        <MemoryRouter initialEntries={[`/blogs/${id}`]}>
            <Routes>
                <Route
                    path="/blogs/:id"
                    element={<DetalleBlog />}
                />

                <Route
                    path="/blogs"
                    element={<h1>Listado de noticias</h1>}
                />
            </Routes>
        </MemoryRouter>
    )
}

describe('C4-05 - DetalleBlog', () => {

    // PRUEBA 1: INFORMACIÓN PRINCIPAL
    it('muestra la información principal de la noticia', () => {
        renderizarDetalle()

        expect(
            screen.getByRole('heading', {
                name: blogPrueba.titulo
            })
        ).toBeInTheDocument()

        expect(
            screen.getByText(blogPrueba.categoria)
        ).toBeInTheDocument()

        expect(
            screen.getByText(blogPrueba.fecha)
        ).toBeInTheDocument()

        expect(
            screen.getByText(blogPrueba.introduccion)
        ).toBeInTheDocument()
    })

    // PRUEBA 2: IMAGEN PRINCIPAL
    it('muestra la imagen con su texto alternativo', () => {
        renderizarDetalle()

        const imagen = screen.getByRole('img', {
            name: blogPrueba.titulo
        })

        expect(imagen).toHaveAttribute(
            'src',
            blogPrueba.imagen
        )

        expect(imagen).toHaveAttribute(
            'alt',
            blogPrueba.titulo
        )
    })

    // PRUEBA 3: CONTENIDO DE LA NOTICIA
    it('muestra todas las secciones y párrafos de la noticia', () => {
        renderizarDetalle()

        blogPrueba.secciones.forEach(seccion => {

            expect(
                screen.getByRole('heading', {
                    name: seccion.titulo
                })
            ).toBeInTheDocument()

            seccion.parrafos.forEach(parrafo => {
                expect(
                    screen.getByText(parrafo)
                ).toBeInTheDocument()
            })
        })
    })

    // PRUEBA 4: ENLACE DE REGRESO
    it('incluye el enlace para regresar al listado de blogs', () => {
        renderizarDetalle()

        expect(
            screen.getByRole('link', {
                name: /Volver al blog/i
            })
        ).toHaveAttribute('href', '/blogs')
    })

    // PRUEBA 5: FUENTE ORIGINAL
    it('incluye el enlace seguro a la fuente original', () => {
        renderizarDetalle()

        const enlace = screen.getByRole('link', {
            name: /Ver fuente original/i
        })

        expect(enlace).toHaveAttribute(
            'href',
            blogPrueba.fuente
        )

        expect(enlace).toHaveAttribute(
            'target',
            '_blank'
        )

        expect(enlace).toHaveAttribute(
            'rel',
            'noopener noreferrer'
        )
    })

    // PRUEBA 6: NOTICIA INEXISTENTE
    it('muestra un mensaje cuando la noticia no existe', () => {
        renderizarDetalle('NOEXISTE')

        expect(
            screen.getByRole('heading', {
                name: 'Noticia no encontrada'
            })
        ).toBeInTheDocument()

        expect(
            screen.getByText(
                'La noticia que buscas no existe o fue eliminada.'
            )
        ).toBeInTheDocument()

        expect(
            screen.getByRole('link', {
                name: /Volver al blog/i
            })
        ).toHaveAttribute('href', '/blogs')

        expect(
            screen.queryByRole('link', {
                name: /Ver fuente original/i
            })
        ).not.toBeInTheDocument()

        expect(
            screen.queryByRole('img')
        ).not.toBeInTheDocument()
    })
})
