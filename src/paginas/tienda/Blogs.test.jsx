
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, within } from '@testing-library/react'
import '@testing-library/jest-dom/vitest'
import { MemoryRouter } from 'react-router'

import Blogs from './Blogs'
import blogs from '../../datos/blogs'

afterEach(() => {
    cleanup()
})

function renderizarBlogs() {
    return render(
        <MemoryRouter>
            <Blogs />
        </MemoryRouter>
    )
}

describe('C4-02 - Página Blogs', () => {

    // PRUEBA 1: TÍTULO SEMÁNTICO
    it('muestra el título principal de Blogs', () => {
        renderizarBlogs()

        expect(
            screen.getByRole('heading', {
                level: 1,
                name: 'Blog y noticias'
            })
        ).toBeInTheDocument()
    })

    // PRUEBA 2: NOTICIAS
    it('muestra todas las noticias disponibles', () => {
        renderizarBlogs()

        const seccion = screen.getByRole('region', {
            name: 'Noticias de gastronomía'
        })

        blogs.forEach((blog) => {
            expect(
                within(seccion).getByRole('heading', {
                    name: blog.titulo
                })
            ).toBeInTheDocument()
        })
    })

    // PRUEBA 3: SECCIÓN MULTIMEDIA
    it('muestra una sección accesible para el video', () => {
        renderizarBlogs()

        const seccion = screen.getByRole('region', {
            name: 'El arte de la pastelería'
        })

        expect(seccion).toBeInTheDocument()

        expect(
            within(seccion).getByRole('heading', {
                level: 2,
                name: 'El arte de la pastelería'
            })
        ).toBeInTheDocument()
    })

    // PRUEBA 4: VIDEO EMBEBIDO
    it('incorpora el video con atributos accesibles', () => {
        renderizarBlogs()

        const video = screen.getByTitle(
            'Tutorial de decoración de tortas'
        )

        expect(video.tagName).toBe('IFRAME')

        expect(video).toHaveAttribute(
            'src',
            'https://www.youtube-nocookie.com/embed/QW9eKbr5Gw4'
        )

        expect(video).toHaveAttribute('loading', 'lazy')
        expect(video).toHaveAttribute('allowfullscreen')
    })

    // PRUEBA 5: ENLACE EXTERNO
    it('incluye un enlace seguro al video original', () => {
        renderizarBlogs()

        const enlace = screen.getByRole('link', {
            name: 'Ver video en YouTube'
        })

        expect(enlace).toHaveAttribute(
            'href',
            'https://www.youtube.com/watch?v=QW9eKbr5Gw4'
        )

        expect(enlace).toHaveAttribute('target', '_blank')

        expect(enlace).toHaveAttribute(
            'rel',
            'noopener noreferrer'
        )
    })

})
