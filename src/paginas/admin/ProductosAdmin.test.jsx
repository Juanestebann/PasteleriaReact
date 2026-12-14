
import {
    describe,
    it,
    expect,
    beforeEach,
    afterEach,
    vi
} from 'vitest'

import {
    fireEvent,
    render,
    screen,
    within,
    waitFor,
    cleanup,
    act
} from '@testing-library/react'

import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom/vitest'

import ProductosAdmin from './ProductosAdmin'
import { productosIniciales } from '../../datos/productos'

import {
    obtenerProductos,
    eliminarProductoApi
} from '../../servicios/productosApi'

// Simulación de las llamadas a la API
vi.mock('../../servicios/productosApi', () => ({
    obtenerProductos: vi.fn(),
    eliminarProductoApi: vi.fn()
}))

const productosPrueba = [
    {
        id: 1,
        codigo: 'TC001',
        nombre: 'Torta de Chocolate',
        precio: 45000,
        imagen: '/img/chocolate.png',
        categoria: 'tortas',
        stock: 10,
        stockCritico: 3
    },
    {
        id: 2,
        codigo: 'TC002',
        nombre: 'Torta de Frutilla',
        precio: 35000,
        imagen: '/img/frutilla.png',
        categoria: 'tortas',
        stock: 2,
        stockCritico: 3
    },
    {
        id: 3,
        codigo: 'GA001',
        nombre: 'Galletas de Vainilla',
        precio: 5000,
        imagen: '/img/galletas.png',
        categoria: 'galletas',
        stock: 0,
        stockCritico: 2
    }
]

beforeEach(() => {
    vi.resetAllMocks()

    obtenerProductos.mockResolvedValue(productosPrueba)
    eliminarProductoApi.mockResolvedValue(undefined)

    vi.spyOn(window, 'confirm').mockReturnValue(true)

    vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
})

// Renderiza con productos entregados mediante props
function renderizarAdmin(
    productos = productosPrueba,
    propiedades = {}
) {
    return render(
        <MemoryRouter>
            <ProductosAdmin
                productos={productos}
                {...propiedades}
            />
        </MemoryRouter>
    )
}

// Renderiza utilizando la API simulada
function renderizarAdminApi(propiedades = {}) {
    return render(
        <MemoryRouter>
            <ProductosAdmin {...propiedades} />
        </MemoryRouter>
    )
}

// ==================================================
// PRUEBAS ORIGINALES
// ==================================================

describe('C08 - Administración de productos', () => {

    it('muestra los productos registrados', () => {
        renderizarAdmin()

        expect(screen.getByText('TC001')).toBeInTheDocument()
        expect(screen.getByText('TC002')).toBeInTheDocument()
        expect(screen.getByText('GA001')).toBeInTheDocument()
    })

    it('muestra el total de productos', () => {
        renderizarAdmin()

        expect(
            screen.getByText('Total productos')
        ).toBeInTheDocument()

        const tarjetas = document.querySelectorAll(
            '#productos-resumen .producto-resumen'
        )

        expect(tarjetas).toHaveLength(2)

        expect(
            within(tarjetas[0]).getByText('3')
        ).toBeInTheDocument()
    })

    it('identifica los productos con stock crítico', () => {
        renderizarAdmin()

        const filas = screen.getAllByRole('row')

        expect(filas).toHaveLength(4)

        expect(
            screen.getByText('Sin stock')
        ).toBeInTheDocument()

        expect(
            screen.getAllByText('Stock crítico').length
        ).toBeGreaterThan(0)
    })

    it('busca productos por nombre', () => {
        renderizarAdmin()

        fireEvent.change(
            screen.getByLabelText('Buscar producto'),
            { target: { value: 'Frutilla' } }
        )

        expect(
            screen.getByText('TC002')
        ).toBeInTheDocument()

        expect(
            screen.queryByText('TC001')
        ).not.toBeInTheDocument()

        expect(
            screen.getAllByRole('row')
        ).toHaveLength(2)
    })

    it('busca productos por código', () => {
        renderizarAdmin()

        fireEvent.change(
            screen.getByLabelText('Buscar producto'),
            { target: { value: 'GA001' } }
        )

        expect(
            screen.getByText('GA001')
        ).toBeInTheDocument()

        expect(
            screen.queryByText('TC001')
        ).not.toBeInTheDocument()
    })

    it('filtra los productos con stock crítico', () => {
        renderizarAdmin()

        fireEvent.change(
            screen.getByLabelText('Filtrar productos'),
            { target: { value: 'criticos' } }
        )

        expect(
            screen.queryByText('TC001')
        ).not.toBeInTheDocument()

        expect(
            screen.getByText('TC002')
        ).toBeInTheDocument()

        expect(
            screen.getByText('GA001')
        ).toBeInTheDocument()
    })

    it('filtra los productos por categoría', () => {
        renderizarAdmin()

        fireEvent.change(
            screen.getByLabelText('Filtrar productos'),
            { target: { value: 'galletas' } }
        )

        expect(
            screen.getByText('GA001')
        ).toBeInTheDocument()

        expect(
            screen.queryByText('TC001')
        ).not.toBeInTheDocument()
    })

    it('muestra un mensaje si no hay coincidencias', () => {
        renderizarAdmin()

        fireEvent.change(
            screen.getByLabelText('Buscar producto'),
            { target: { value: 'Producto inexistente' } }
        )

        expect(
            screen.getByText('No se encontraron productos.')
        ).toBeInTheDocument()
    })

    it('construye correctamente las rutas de edición', () => {
        renderizarAdmin()

        expect(
            screen.getByRole('link', {
                name: 'Editar Torta de Chocolate'
            })
        ).toHaveAttribute(
            'href',
            '/admin/productos/TC001/editar'
        )
    })

    it('incluye el enlace para crear productos', () => {
        renderizarAdmin()

        expect(
            screen.getByRole('link', {
                name: /Nuevo producto/
            })
        ).toHaveAttribute(
            'href',
            '/admin/productos/nuevo'
        )
    })

    it('carga los productos reales del catálogo', () => {
        renderizarAdmin(productosIniciales)

        const tarjetas = document.querySelectorAll(
            '#productos-resumen .producto-resumen'
        )

        expect(
            within(tarjetas[0]).getByText(
                String(productosIniciales.length)
            )
        ).toBeInTheDocument()

        expect(
            screen.getAllByRole('row')
        ).toHaveLength(productosIniciales.length + 1)
    })
})

// ==================================================
// C4-05: NUEVAS PRUEBAS DE COBERTURA
// ==================================================

describe('C4-05 - Cobertura adicional de ProductosAdmin', () => {

    // PRUEBA 12: CARGA DESDE LA API
    it('consulta los productos desde la API', async () => {
        renderizarAdminApi()

        expect(
            screen.getByText('Cargando productos...')
        ).toBeInTheDocument()

        expect(
            await screen.findByText('TC001')
        ).toBeInTheDocument()

        expect(
            obtenerProductos
        ).toHaveBeenCalledTimes(1)

        expect(
            screen.queryByText('Cargando productos...')
        ).not.toBeInTheDocument()
    })

    // PRUEBA 13: ERROR DE CARGA
    it('muestra un mensaje cuando falla la API', async () => {
        obtenerProductos.mockRejectedValueOnce(
            new Error('Error de conexión')
        )

        renderizarAdminApi()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se pudieron cargar los productos.'
        )

        expect(
            screen.getByRole('button', {
                name: 'Reintentar'
            })
        ).toBeInTheDocument()
    })

    // PRUEBA 14: REINTENTAR CARGA
    it('permite reintentar la carga después de un error', async () => {
        obtenerProductos
            .mockRejectedValueOnce(
                new Error('Error temporal')
            )
            .mockResolvedValueOnce(productosPrueba)

        renderizarAdminApi()

        await screen.findByRole('alert')

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Reintentar'
            })
        )

        expect(
            await screen.findByText('TC001')
        ).toBeInTheDocument()

        expect(
            obtenerProductos
        ).toHaveBeenCalledTimes(2)

        expect(
            screen.queryByRole('alert')
        ).not.toBeInTheDocument()
    })

    // PRUEBA 15: RESPUESTA INVÁLIDA
    it('rechaza una respuesta de la API que no es un arreglo', async () => {
        obtenerProductos.mockResolvedValueOnce({
            mensaje: 'Respuesta inválida'
        })

        renderizarAdminApi()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se pudieron cargar los productos.'
        )
    })

    // PRUEBA 16: PERMISOS DE SOLO LECTURA
    it('oculta las acciones cuando no tiene permisos de gestión', () => {
        renderizarAdmin(productosPrueba, {
            puedeGestionar: false
        })

        expect(
            screen.queryByRole('link', {
                name: /Nuevo producto/
            })
        ).not.toBeInTheDocument()

        expect(
            screen.queryByRole('link', {
                name: 'Editar Torta de Chocolate'
            })
        ).not.toBeInTheDocument()

        expect(
            screen.queryByRole('button', {
                name: 'Eliminar Torta de Chocolate'
            })
        ).not.toBeInTheDocument()

        expect(
            screen.getAllByText('Solo lectura')
        ).toHaveLength(3)
    })

    // PRUEBA 17: CANCELAR ELIMINACIÓN
    it('no elimina un producto si se cancela la confirmación', () => {
        window.confirm.mockReturnValue(false)

        renderizarAdmin()

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Eliminar Torta de Chocolate'
            })
        )

        expect(window.confirm).toHaveBeenCalledTimes(1)

        expect(
            eliminarProductoApi
        ).not.toHaveBeenCalled()

        expect(
            screen.getByText('TC001')
        ).toBeInTheDocument()
    })

    // PRUEBA 18: CALLBACK DE ELIMINACIÓN
    it('utiliza el callback de eliminación cuando se proporciona', () => {
        const onEliminar = vi.fn()

        renderizarAdmin(productosPrueba, {
            onEliminar
        })

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Eliminar Torta de Chocolate'
            })
        )

        expect(
            onEliminar
        ).toHaveBeenCalledWith('TC001')

        expect(
            eliminarProductoApi
        ).not.toHaveBeenCalled()
    })

    // PRUEBA 19: PRODUCTO SIN IDENTIFICADOR
    it('muestra un error si el producto no tiene identificador', () => {
        const productoSinId = {
            ...productosPrueba[0],
            id: undefined
        }

        renderizarAdmin([productoSinId])

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Eliminar Torta de Chocolate'
            })
        )

        expect(
            screen.getByRole('alert')
        ).toHaveTextContent(
            'No se encontró el identificador del producto.'
        )

        expect(
            eliminarProductoApi
        ).not.toHaveBeenCalled()
    })

    // PRUEBA 20: ELIMINACIÓN EXITOSA Y SINCRONIZACIÓN
    it('elimina un producto desde la API y actualiza el inventario', async () => {
        const escucharEvento = vi.fn()

        window.addEventListener(
            'inventario-productos-actualizado',
            escucharEvento
        )

        try {
            renderizarAdminApi()

            await screen.findByText('TC001')

            fireEvent.click(
                screen.getByRole('button', {
                    name: 'Eliminar Torta de Chocolate'
                })
            )

            await waitFor(() => {
                expect(
                    screen.queryByText('TC001')
                ).not.toBeInTheDocument()
            })

            expect(
                eliminarProductoApi
            ).toHaveBeenCalledWith(1)

            expect(
                escucharEvento
            ).toHaveBeenCalledTimes(1)

            expect(
                screen.getByText('TC002')
            ).toBeInTheDocument()

            expect(
                screen.getByText('GA001')
            ).toBeInTheDocument()
        } finally {
            window.removeEventListener(
                'inventario-productos-actualizado',
                escucharEvento
            )
        }
    })

    // PRUEBA 21: ELIMINACIÓN EN PROGRESO
    it('deshabilita los botones mientras elimina un producto', async () => {
        let resolverEliminacion

        eliminarProductoApi.mockReturnValueOnce(
            new Promise(resolve => {
                resolverEliminacion = resolve
            })
        )

        renderizarAdminApi()

        await screen.findByText('TC001')

        const botonEliminar = screen.getByRole('button', {
            name: 'Eliminar Torta de Chocolate'
        })

        fireEvent.click(botonEliminar)

        expect(botonEliminar).toBeDisabled()

        expect(
            botonEliminar
        ).toHaveTextContent('Eliminando...')

        expect(
            screen.getByRole('button', {
                name: 'Eliminar Torta de Frutilla'
            })
        ).toBeDisabled()

        await act(async () => {
            resolverEliminacion()
        })

        expect(
            screen.queryByText('TC001')
        ).not.toBeInTheDocument()

        expect(
            screen.getByRole('button', {
                name: 'Eliminar Torta de Frutilla'
            })
        ).toBeEnabled()
    })

    // PRUEBA 22: ERROR 403
    it('muestra un mensaje cuando la API rechaza los permisos', async () => {
        eliminarProductoApi.mockRejectedValueOnce({
            response: {
                status: 403
            }
        })

        renderizarAdminApi()

        await screen.findByText('TC001')

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Eliminar Torta de Chocolate'
            })
        )

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No tienes permisos para eliminar productos.'
        )

        expect(
            screen.getByText('TC001')
        ).toBeInTheDocument()
    })

    // PRUEBA 23: ERROR 404
    it('avisa cuando el producto ya no existe en el servidor', async () => {
        eliminarProductoApi.mockRejectedValueOnce({
            response: {
                status: 404
            }
        })

        renderizarAdminApi()

        await screen.findByText('TC001')

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Eliminar Torta de Chocolate'
            })
        )

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'El producto ya no existe en el servidor.'
        )
    })

    // PRUEBA 24: ERROR GENERAL DE ELIMINACIÓN
    it('muestra un mensaje ante un error general de eliminación', async () => {
        eliminarProductoApi.mockRejectedValueOnce(
            new Error('Error del servidor')
        )

        renderizarAdminApi()

        await screen.findByText('TC001')

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Eliminar Torta de Chocolate'
            })
        )

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se pudo eliminar el producto. Inténtalo nuevamente.'
        )

        expect(
            screen.getByText('TC001')
        ).toBeInTheDocument()

        expect(
            screen.getByRole('button', {
                name: 'Eliminar Torta de Chocolate'
            })
        ).toBeEnabled()
    })
})
