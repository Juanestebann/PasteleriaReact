
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, cleanup, within, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom/vitest'

import Inicio from './Inicio'
import { productosIniciales } from '../../datos/productos'

// Limpia el almacenamiento antes de cada prueba
beforeEach(() => {
    localStorage.clear()
})

// Limpia el DOM y restaura las simulaciones
afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    localStorage.clear()
})

// Renderiza Inicio dentro de React Router
function renderizarInicio(productos) {
    return render(
        <MemoryRouter>
            <Inicio productos={productos} />
        </MemoryRouter>
    )
}

describe('J06 - Página Inicio', () => {

    // PRUEBA 1: HERO PRINCIPAL
    it('muestra el título principal y el botón Ver carta', () => {
        renderizarInicio()

        expect(
            screen.getByRole('heading', {
                name: /Disfruta lo mejor de nuestra pastelería/i
            })
        ).toBeInTheDocument()

        expect(
            screen.getByRole('link', { name: 'Ver carta' })
        ).toHaveAttribute('href', '/productos')
    })

    // PRUEBA 2: BENEFICIOS
    it('muestra los tres beneficios originales', () => {
        renderizarInicio()

        expect(
            screen.getByText(/Repostería artesanal/i)
        ).toBeInTheDocument()

        expect(
            screen.getByText(/Pide por WhatsApp/i)
        ).toBeInTheDocument()

        expect(
            screen.getByText(/Visítanos/i)
        ).toBeInTheDocument()
    })

    // PRUEBA 3: PRODUCTOS DESTACADOS
    it('renderiza ocho productos destacados', () => {
        renderizarInicio()

        const catalogo = document.querySelector('#productos')

        expect(catalogo).not.toBeNull()

        const productos = catalogo.querySelectorAll(
            'article.producto-completo'
        )

        expect(productos).toHaveLength(8)
    })

    // PRUEBA 4: ENLACES A PRODUCTOS
    it('muestra los enlaces correctos de cada producto', () => {
        renderizarInicio()

        const codigos = [
            'TC001',
            'TC002',
            'TT001',
            'TT002',
            'PI001',
            'PI002',
            'PSA001',
            'PSA002'
        ]

        const catalogo = document.querySelector('#productos')

        const enlaces = within(catalogo).getAllByRole('link', {
            name: 'Ver detalle'
        })

        expect(enlaces).toHaveLength(8)

        codigos.forEach((codigo) => {
            expect(
                enlaces.some(
                    (enlace) =>
                        enlace.getAttribute('href') === `/producto/${codigo}`
                )
            ).toBe(true)
        })
    })

    // PRUEBA 5: INVENTARIO PERSISTENTE
    it('utiliza el inventario guardado y sus precios actualizados', () => {
        const editado = {
            ...productosIniciales[0],
            nombre: 'Torta de temporada',
            precio: 39000
        }

        localStorage.setItem(
            'productos',
            JSON.stringify([editado])
        )

        renderizarInicio()

        expect(
            screen.getByText('Torta de temporada')
        ).toBeInTheDocument()

        expect(
            screen.getByText('$39.000 CLP')
        ).toBeInTheDocument()

        expect(
            document.querySelectorAll(
                '#productos article.producto-completo'
            )
        ).toHaveLength(1)
    })

    // PRUEBA 6: PROMOCIÓN
    it('muestra la promoción 50 Aniversario', () => {
        renderizarInicio()

        expect(
            screen.getByRole('heading', {
                name: '50 Aniversario'
            })
        ).toBeInTheDocument()

        expect(
            screen.getByText('FELICES50')
        ).toBeInTheDocument()

        expect(
            screen.getByRole('link', {
                name: 'Registrarme'
            })
        ).toHaveAttribute('href', '/registro')
    })

})

describe('C4-05 - Cobertura adicional de Inicio', () => {

    // PRUEBA 7: INVENTARIO RECIBIDO POR PROPS
    it('utiliza los productos recibidos mediante props', () => {
        const producto = {
            ...productosIniciales[0],
            nombre: 'Torta especial de prueba',
            precio: 25000,
            stock: 5
        }

        renderizarInicio([producto])

        expect(
            screen.getByText('Torta especial de prueba')
        ).toBeInTheDocument()

        expect(
            screen.getByText('$25.000 CLP')
        ).toBeInTheDocument()

        expect(
            document.querySelectorAll(
                '#productos article.producto-completo'
            )
        ).toHaveLength(1)
    })

    // PRUEBA 8: INVENTARIO VACÍO
    it('no muestra tarjetas cuando recibe un inventario vacío', () => {
        renderizarInicio([])

        expect(
            document.querySelectorAll(
                '#productos article.producto-completo'
            )
        ).toHaveLength(0)

        expect(
            screen.getByRole('heading', {
                name: 'Explora nuestra carta'
            })
        ).toBeInTheDocument()
    })

    // PRUEBA 9: AGREGAR PRODUCTO AL CARRITO
    it('agrega un producto al carrito y muestra el mensaje de éxito', () => {
        const producto = {
            ...productosIniciales[0],
            stock: 5
        }

        renderizarInicio([producto])

        fireEvent.click(
            screen.getByRole('button', {
                name: `Agregar ${producto.nombre} al carrito`
            })
        )

        expect(
            screen.getByRole('status')
        ).toHaveTextContent(
            `${producto.nombre} añadido al carrito.`
        )

        const carrito = JSON.parse(
            localStorage.getItem('carrito')
        )

        expect(carrito).toHaveLength(1)

        expect(carrito[0]).toMatchObject({
            codigo: producto.codigo,
            nombre: producto.nombre,
            cantidad: 1
        })
    })

    // PRUEBA 10: STOCK ALCANZADO
    it('impide agregar más unidades cuando se alcanza el stock', () => {
        const producto = {
            ...productosIniciales[0],
            stock: 1
        }

        localStorage.setItem(
            'carrito',
            JSON.stringify([
                {
                    ...producto,
                    cantidad: 1
                }
            ])
        )

        renderizarInicio([producto])

        fireEvent.click(
            screen.getByRole('button', {
                name: `Agregar ${producto.nombre} al carrito`
            })
        )

        expect(
            screen.getByRole('status')
        ).toHaveTextContent(
            `No se pudo añadir ${producto.nombre}: se alcanzó el stock disponible.`
        )

        const carrito = JSON.parse(
            localStorage.getItem('carrito')
        )

        expect(carrito).toHaveLength(1)
        expect(carrito[0].cantidad).toBe(1)
    })

    // PRUEBA 11: ERROR DE ALMACENAMIENTO
    it('muestra un mensaje cuando no puede guardar el carrito', () => {
        const producto = {
            ...productosIniciales[0],
            stock: 5
        }

        renderizarInicio([producto])

        vi.spyOn(Storage.prototype, 'setItem')
            .mockImplementation(() => {
                throw new Error('Error de almacenamiento simulado')
            })

        fireEvent.click(
            screen.getByRole('button', {
                name: `Agregar ${producto.nombre} al carrito`
            })
        )

        expect(
            screen.getByRole('status')
        ).toHaveTextContent(
            'No se pudo guardar el carrito. Inténtalo de nuevo.'
        )

        expect(
            localStorage.getItem('carrito')
        ).toBeNull()
    })

})
