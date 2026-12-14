
import {
    describe,
    expect,
    it,
    vi,
    beforeEach,
    afterEach
} from 'vitest'

import {
    fireEvent,
    render,
    screen,
    cleanup,
    act
} from '@testing-library/react'

import { MemoryRouter, Route, Routes } from 'react-router'
import '@testing-library/jest-dom/vitest'

import EditorProducto from './EditorProducto'
import { productosIniciales } from '../../datos/productos'

import {
    obtenerProductos,
    obtenerProductoPorCodigo,
    crearProductoApi,
    actualizarProductoApi
} from '../../servicios/productosApi'

// C4-05: simulación de servicios del backend
vi.mock('../../servicios/productosApi', () => ({
    obtenerProductos: vi.fn(),
    obtenerProductoPorCodigo: vi.fn(),
    crearProductoApi: vi.fn(),
    actualizarProductoApi: vi.fn()
}))

const inventarioPrueba = productosIniciales.map(
    (producto, indice) => ({
        ...producto,
        id: indice + 1
    })
)

const productoPrueba = inventarioPrueba.find(
    producto => producto.codigo === 'TC001'
)

beforeEach(() => {
    vi.resetAllMocks()

    obtenerProductos.mockResolvedValue(inventarioPrueba)

    obtenerProductoPorCodigo.mockResolvedValue(
        productoPrueba
    )

    crearProductoApi.mockResolvedValue(undefined)

    actualizarProductoApi.mockResolvedValue(undefined)

    vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
})

// Renderiza el editor con datos externos o mediante API
function renderizarEditor({
                              ruta = '/admin/productos/nuevo',
                              onCrear = vi.fn(),
                              onActualizar = vi.fn(),
                              usarApi = false
                          } = {}) {

    const propiedades = usarApi
        ? {}
        : {
            productos: productosIniciales,
            onCrear,
            onActualizar
        }

    return render(
        <MemoryRouter initialEntries={[ruta]}>
            <Routes>

                <Route
                    path="/admin/productos/nuevo"
                    element={
                        <EditorProducto {...propiedades} />
                    }
                />

                <Route
                    path="/admin/productos/:codigo/editar"
                    element={
                        <EditorProducto {...propiedades} />
                    }
                />

                <Route
                    path="/admin/productos"
                    element={
                        <h1>Listado de productos</h1>
                    }
                />

            </Routes>
        </MemoryRouter>
    )
}

// Completa un formulario válido de creación
function completarFormulario() {

    const campos = {
        'Código': 'TEST001',
        'Nombre': 'Torta de prueba',
        'Precio': '15000',
        'Imagen': '/img/torta-prueba.png',
        'Descripción': 'Torta utilizada para pruebas',
        'Categoría': 'cuadradas',
        'Stock': '10',
        'Stock crítico': '3'
    }

    Object.entries(campos).forEach(([campo, valor]) => {
        fireEvent.change(
            screen.getByLabelText(campo),
            { target: { value: valor } }
        )
    })
}

// Envía el formulario de creación
function enviarCreacion() {
    completarFormulario()

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Crear producto'
        })
    )
}

// Modifica el precio y guarda los cambios
function enviarEdicion(precio = '48000') {

    fireEvent.change(
        screen.getByLabelText('Precio'),
        { target: { value: precio } }
    )

    fireEvent.click(
        screen.getByRole('button', {
            name: 'Guardar cambios'
        })
    )
}

// ==================================================
// PRUEBAS ORIGINALES
// ==================================================

describe('C10 - EditorProducto', () => {

    // PRUEBA 1
    it('muestra el formulario vacío para crear productos', () => {
        renderizarEditor()

        expect(
            screen.getByRole('heading', {
                name: 'Nuevo producto'
            })
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText('Código')
        ).toHaveValue('')

        expect(
            screen.getByRole('button', {
                name: 'Crear producto'
            })
        ).toBeInTheDocument()
    })

    // PRUEBA 2
    it('carga los datos del producto seleccionado al editar', () => {

        renderizarEditor({
            ruta: '/admin/productos/TC001/editar'
        })

        expect(
            screen.getByRole('heading', {
                name: 'Editar producto'
            })
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText('Código')
        ).toHaveValue('TC001')

        expect(
            screen.getByLabelText('Código')
        ).toBeDisabled()

        expect(
            screen.getByLabelText('Precio').value
        ).toBe('45000')
    })

    // PRUEBA 3
    it('muestra un mensaje cuando el producto no existe', () => {

        renderizarEditor({
            ruta: '/admin/productos/NOEXISTE/editar'
        })

        expect(
            screen.getByText('Producto no encontrado')
        ).toBeInTheDocument()

        expect(
            screen.queryByRole('button', {
                name: 'Guardar cambios'
            })
        ).not.toBeInTheDocument()
    })

    // PRUEBA 4
    it('no permite crear un producto con formulario vacío', () => {

        const onCrear = vi.fn()

        renderizarEditor({ onCrear })

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Crear producto'
            })
        )

        expect(onCrear).not.toHaveBeenCalled()

        expect(
            screen.getAllByRole('alert').length
        ).toBeGreaterThan(0)
    })

    // PRUEBA 5
    it('actualiza un producto existente y vuelve al listado', () => {

        const onActualizar = vi.fn()

        renderizarEditor({
            ruta: '/admin/productos/TC001/editar',
            onActualizar
        })

        enviarEdicion()

        expect(onActualizar).toHaveBeenCalledWith(
            expect.objectContaining({
                codigo: 'TC001',
                precio: 48000
            })
        )

        expect(
            screen.getByRole('heading', {
                name: 'Listado de productos'
            })
        ).toBeInTheDocument()
    })

    // PRUEBA 6
    it('permite cancelar y regresar al listado', () => {

        renderizarEditor()

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Cancelar'
            })
        )

        expect(
            screen.getByRole('heading', {
                name: 'Listado de productos'
            })
        ).toBeInTheDocument()
    })

    // PRUEBA 7
    it('crea un producto válido y regresa al listado', () => {

        const onCrear = vi.fn()

        renderizarEditor({ onCrear })

        enviarCreacion()

        expect(onCrear).toHaveBeenCalledTimes(1)

        expect(onCrear).toHaveBeenCalledWith(
            expect.objectContaining({
                codigo: 'TEST001',
                nombre: 'Torta de prueba',
                precio: 15000,
                imagen: '/img/torta-prueba.png',
                descripcion: 'Torta utilizada para pruebas',
                categoria: 'cuadradas',
                stock: 10,
                stockCritico: 3
            })
        )

        expect(
            screen.getByRole('heading', {
                name: 'Listado de productos'
            })
        ).toBeInTheDocument()
    })

    // PRUEBA 8
    it('mantiene el código original al editar un producto', () => {

        const onActualizar = vi.fn()

        renderizarEditor({
            ruta: '/admin/productos/TC001/editar',
            onActualizar
        })

        expect(
            screen.getByLabelText('Código')
        ).toBeDisabled()

        enviarEdicion('50000')

        expect(onActualizar).toHaveBeenCalledWith(
            expect.objectContaining({
                codigo: 'TC001',
                precio: 50000
            })
        )
    })
})

// ==================================================
// C4-05: PRUEBAS ADICIONALES DE COBERTURA
// ==================================================

describe('C4-05 - Cobertura adicional de EditorProducto', () => {

    // PRUEBA 9: CARGA DEL INVENTARIO
    it('carga el inventario desde la API en modo creación', async () => {

        renderizarEditor({
            usarApi: true
        })

        expect(
            screen.getByRole('status')
        ).toHaveTextContent(
            'Cargando datos del producto...'
        )

        expect(
            await screen.findByLabelText('Código')
        ).toHaveValue('')

        expect(
            obtenerProductos
        ).toHaveBeenCalledTimes(1)

        expect(
            obtenerProductoPorCodigo
        ).not.toHaveBeenCalled()
    })

    // PRUEBA 10: CARGA DE PRODUCTO POR CÓDIGO
    it('consulta el producto seleccionado desde la API', async () => {

        renderizarEditor({
            usarApi: true,
            ruta: '/admin/productos/TC001/editar'
        })

        const codigo = await screen.findByLabelText('Código')

        expect(codigo).toHaveValue('TC001')

        expect(codigo).toBeDisabled()

        expect(
            obtenerProductoPorCodigo
        ).toHaveBeenCalledWith('TC001')

        expect(
            screen.getByLabelText('Precio').value
        ).toBe(String(productoPrueba.precio))
    })

    // PRUEBA 11: ERROR 404
    it('muestra el error 404 cuando el producto no existe en la API', async () => {

        obtenerProductoPorCodigo.mockRejectedValueOnce({
            response: {
                status: 404
            }
        })

        renderizarEditor({
            usarApi: true,
            ruta: '/admin/productos/NOEXISTE/editar'
        })

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'Producto no encontrado.'
        )

        expect(
            screen.getByRole('heading', {
                name: 'Producto no encontrado'
            })
        ).toBeInTheDocument()

        expect(
            screen.queryByRole('button', {
                name: 'Guardar cambios'
            })
        ).not.toBeInTheDocument()
    })

    // PRUEBA 12: ERROR DE CARGA Y REINTENTO
    it('permite reintentar la carga cuando falla la conexión', async () => {

        obtenerProductos
            .mockRejectedValueOnce(
                new Error('Error de conexión')
            )
            .mockResolvedValueOnce(inventarioPrueba)

        renderizarEditor({
            usarApi: true
        })

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se pudieron cargar los datos del producto.'
        )

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Reintentar carga'
            })
        )

        expect(
            await screen.findByLabelText('Código')
        ).toHaveValue('')

        expect(
            obtenerProductos
        ).toHaveBeenCalledTimes(2)

        expect(
            screen.queryByRole('alert')
        ).not.toBeInTheDocument()
    })

    // PRUEBA 13: INVENTARIO INVÁLIDO
    it('detecta una respuesta de inventario que no es un arreglo', async () => {

        obtenerProductos.mockResolvedValueOnce({
            mensaje: 'Inventario inválido'
        })

        renderizarEditor({
            usarApi: true
        })

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se pudieron cargar los datos del producto.'
        )
    })

    // PRUEBA 14: CREACIÓN MEDIANTE API
    it('crea un producto mediante la API y sincroniza el inventario', async () => {

        const escucharEvento = vi.fn()

        window.addEventListener(
            'inventario-productos-actualizado',
            escucharEvento
        )

        try {

            renderizarEditor({
                usarApi: true
            })

            await screen.findByLabelText('Código')

            enviarCreacion()

            expect(
                await screen.findByRole('heading', {
                    name: 'Listado de productos'
                })
            ).toBeInTheDocument()

            expect(
                crearProductoApi
            ).toHaveBeenCalledTimes(1)

            expect(
                crearProductoApi
            ).toHaveBeenCalledWith(
                expect.objectContaining({
                    codigo: 'TEST001',
                    nombre: 'Torta de prueba',
                    precio: 15000,
                    stock: 10,
                    stockCritico: 3
                })
            )

            expect(
                escucharEvento
            ).toHaveBeenCalledTimes(1)

            expect(
                actualizarProductoApi
            ).not.toHaveBeenCalled()

        } finally {

            window.removeEventListener(
                'inventario-productos-actualizado',
                escucharEvento
            )
        }
    })

    // PRUEBA 15: ACTUALIZACIÓN MEDIANTE API
    it('actualiza un producto utilizando su identificador de la API', async () => {

        renderizarEditor({
            usarApi: true,
            ruta: '/admin/productos/TC001/editar'
        })

        await screen.findByLabelText('Código')

        enviarEdicion('49000')

        expect(
            await screen.findByRole('heading', {
                name: 'Listado de productos'
            })
        ).toBeInTheDocument()

        expect(
            actualizarProductoApi
        ).toHaveBeenCalledWith(
            productoPrueba.id,
            expect.objectContaining({
                codigo: 'TC001',
                precio: 49000
            })
        )

        expect(
            crearProductoApi
        ).not.toHaveBeenCalled()
    })

    // PRUEBA 16: ESTADO DE GUARDADO
    it('muestra el estado de guardado mientras espera la respuesta', async () => {

        let resolverGuardado

        crearProductoApi.mockReturnValueOnce(
            new Promise(resolve => {
                resolverGuardado = resolve
            })
        )

        renderizarEditor({
            usarApi: true
        })

        await screen.findByLabelText('Código')

        enviarCreacion()

        expect(
            screen.getByText('Guardando producto...')
        ).toBeInTheDocument()

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Crear producto'
            })
        )

        expect(
            crearProductoApi
        ).toHaveBeenCalledTimes(1)

        await act(async () => {
            resolverGuardado()
        })

        expect(
            screen.getByRole('heading', {
                name: 'Listado de productos'
            })
        ).toBeInTheDocument()
    })

    // PRUEBA 17: ERROR 409
    it('muestra un mensaje cuando el código ya está registrado', async () => {

        crearProductoApi.mockRejectedValueOnce({
            response: {
                status: 409
            }
        })

        renderizarEditor({
            usarApi: true
        })

        await screen.findByLabelText('Código')

        enviarCreacion()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'El código del producto ya está registrado.'
        )

        expect(
            screen.queryByRole('button', {
                name: 'Reintentar carga'
            })
        ).not.toBeInTheDocument()

        expect(
            screen.getByRole('heading', {
                name: 'Nuevo producto'
            })
        ).toBeInTheDocument()
    })

    // PRUEBA 18: ERROR 400
    it('muestra un mensaje cuando la API rechaza los datos ingresados', async () => {

        crearProductoApi.mockRejectedValueOnce({
            response: {
                status: 400
            }
        })

        renderizarEditor({
            usarApi: true
        })

        await screen.findByLabelText('Código')

        enviarCreacion()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'Revisa los datos ingresados en el formulario.'
        )

        expect(
            screen.queryByRole('button', {
                name: 'Reintentar carga'
            })
        ).not.toBeInTheDocument()
    })

    // PRUEBA 19: ERROR 403
    it('muestra un mensaje cuando no tiene permisos para guardar', async () => {

        crearProductoApi.mockRejectedValueOnce({
            response: {
                status: 403
            }
        })

        renderizarEditor({
            usarApi: true
        })

        await screen.findByLabelText('Código')

        enviarCreacion()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No tienes permisos para administrar productos.'
        )
    })

    // PRUEBA 20: ERROR GENERAL
    it('mantiene el formulario cuando ocurre un error general de guardado', async () => {

        crearProductoApi.mockRejectedValueOnce(
            new Error('Error del servidor')
        )

        renderizarEditor({
            usarApi: true
        })

        await screen.findByLabelText('Código')

        enviarCreacion()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se pudo guardar el producto. Inténtalo nuevamente.'
        )

        expect(
            screen.getByLabelText('Código')
        ).toHaveValue('TEST001')

        expect(
            screen.queryByText('Guardando producto...')
        ).not.toBeInTheDocument()
    })

    // PRUEBA 21: PRODUCTO SIN IDENTIFICADOR
    it('impide actualizar un producto que no tiene identificador', async () => {

        obtenerProductoPorCodigo.mockResolvedValueOnce({
            ...productoPrueba,
            id: undefined
        })

        renderizarEditor({
            usarApi: true,
            ruta: '/admin/productos/TC001/editar'
        })

        await screen.findByLabelText('Código')

        enviarEdicion()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se pudo guardar el producto. Inténtalo nuevamente.'
        )

        expect(
            actualizarProductoApi
        ).not.toHaveBeenCalled()
    })
})
