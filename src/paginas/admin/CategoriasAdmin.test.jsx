
import {
    describe,
    it,
    expect,
    vi,
    beforeEach,
    afterEach
} from 'vitest'

import {
    render,
    screen,
    fireEvent,
    waitFor
} from '@testing-library/react'

import CategoriasAdmin from './CategoriasAdmin'

import {
    obtenerCategorias,
    crearCategoriaApi,
    actualizarCategoriaApi,
    eliminarCategoriaApi
} from '../../servicios/categorias'

vi.mock('../../servicios/categorias', () => ({
    obtenerCategorias: vi.fn(),
    crearCategoriaApi: vi.fn(),
    actualizarCategoriaApi: vi.fn(),
    eliminarCategoriaApi: vi.fn()
}))

const categoriasIniciales = [
    {
        id: 1,
        nombre: 'Tortas Cuadradas',
        slug: 'cuadradas'
    },
    {
        id: 2,
        nombre: 'Tortas Circulares',
        slug: 'circulares'
    }
]

describe('C3-09 - Administración de categorías', () => {
    beforeEach(() => {
        vi.clearAllMocks()

        obtenerCategorias.mockResolvedValue(
            categoriasIniciales.map(categoria => ({
                ...categoria
            }))
        )

        crearCategoriaApi.mockResolvedValue({})
        actualizarCategoriaApi.mockResolvedValue({})
        eliminarCategoriaApi.mockResolvedValue(undefined)

        vi.spyOn(window, 'confirm').mockReturnValue(true)
        vi.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('carga las categorías desde Spring Boot', async () => {
        render(<CategoriasAdmin />)

        expect(
            screen.getByText('Cargando categorías...')
        ).toBeTruthy()

        expect(
            await screen.findByText('Tortas Cuadradas')
        ).toBeTruthy()

        expect(
            screen.getByText('Tortas Circulares')
        ).toBeTruthy()

        expect(obtenerCategorias).toHaveBeenCalledTimes(1)
    })

    it('muestra el total de categorías recibidas', async () => {
        render(<CategoriasAdmin />)

        await screen.findByText('Tortas Cuadradas')

        const resumen = screen.getByRole('region', {
            name: 'Resumen de categorías'
        })

        expect(resumen.textContent).toContain(
            'Total de categorías'
        )

        expect(
            resumen.querySelector('p')?.textContent
        ).toBe('2')
    })

    it('genera un identificador a partir del nombre', async () => {
        render(<CategoriasAdmin />)

        await screen.findByText('Tortas Cuadradas')

        fireEvent.change(
            screen.getByLabelText('Nombre de la categoría'),
            {
                target: {
                    value: 'Pastelería Artesanal'
                }
            }
        )

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Generar identificador'
            })
        )

        expect(
            screen.getByLabelText(
                'Identificador de la categoría'
            ).value
        ).toBe('pasteleria-artesanal')
    })

    it('crea una categoría mediante la API', async () => {
        render(<CategoriasAdmin />)

        await screen.findByText('Tortas Cuadradas')

        fireEvent.change(
            screen.getByLabelText('Nombre de la categoría'),
            {
                target: {
                    value: 'Categoría de Prueba'
                }
            }
        )

        fireEvent.change(
            screen.getByLabelText('Identificador de la categoría'),
            {
                target: {
                    value: 'prueba'
                }
            }
        )

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Crear categoría'
            })
        )

        await waitFor(() => {
            expect(crearCategoriaApi).toHaveBeenCalledWith({
                nombre: 'Categoría de Prueba',
                slug: 'prueba'
            })
        })

        expect(
            await screen.findByText(
                'Categoría creada correctamente.'
            )
        ).toBeTruthy()

        expect(obtenerCategorias).toHaveBeenCalledTimes(2)
    })

    it('permite editar el nombre de una categoría', async () => {
        render(<CategoriasAdmin />)

        await screen.findByText('Tortas Cuadradas')

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Editar Tortas Cuadradas'
            })
        )

        expect(
            screen.getByLabelText(
                'Identificador de la categoría'
            ).disabled
        ).toBe(true)

        fireEvent.change(
            screen.getByLabelText('Nombre de la categoría'),
            {
                target: {
                    value: 'Tortas Cuadradas Editadas'
                }
            }
        )

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Guardar cambios'
            })
        )

        await waitFor(() => {
            expect(actualizarCategoriaApi).toHaveBeenCalledWith(
                1,
                {
                    nombre: 'Tortas Cuadradas Editadas',
                    slug: 'cuadradas'
                }
            )
        })

        expect(
            await screen.findByText(
                'Categoría actualizada correctamente.'
            )
        ).toBeTruthy()
    })

    it('permite cancelar la edición', async () => {
        render(<CategoriasAdmin />)

        await screen.findByText('Tortas Cuadradas')

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Editar Tortas Cuadradas'
            })
        )

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Cancelar edición'
            })
        )

        expect(
            screen.getByRole('button', {
                name: 'Crear categoría'
            })
        ).toBeTruthy()

        expect(
            screen.getByLabelText(
                'Nombre de la categoría'
            ).value
        ).toBe('')

        expect(actualizarCategoriaApi).not.toHaveBeenCalled()
    })

    it('elimina una categoría después de confirmar', async () => {
        render(<CategoriasAdmin />)

        await screen.findByText('Tortas Cuadradas')

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Eliminar Tortas Circulares'
            })
        )

        await waitFor(() => {
            expect(eliminarCategoriaApi).toHaveBeenCalledWith(2)
        })

        expect(window.confirm).toHaveBeenCalledTimes(1)

        await waitFor(() => {
            expect(
                screen.queryByText('Tortas Circulares')
            ).toBeNull()
        })

        expect(
            screen.getByText(
                'Categoría eliminada correctamente.'
            )
        ).toBeTruthy()
    })

    it('no elimina si el administrador cancela', async () => {
        window.confirm.mockReturnValue(false)

        render(<CategoriasAdmin />)

        await screen.findByText('Tortas Cuadradas')

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Eliminar Tortas Cuadradas'
            })
        )

        expect(eliminarCategoriaApi).not.toHaveBeenCalled()

        expect(
            screen.getByText('Tortas Cuadradas')
        ).toBeTruthy()
    })

    it('muestra el error 409 junto a la tabla', async () => {
        eliminarCategoriaApi.mockRejectedValue({
            response: {
                status: 409,
                data: {
                    mensaje:
                        'No se puede eliminar una categoría que tiene productos asociados.'
                }
            }
        })

        render(<CategoriasAdmin />)

        await screen.findByText('Tortas Cuadradas')

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Eliminar Tortas Cuadradas'
            })
        )

        const alerta = await screen.findByRole('alert')

        expect(alerta.textContent).toContain(
            'No se puede eliminar una categoría que tiene productos asociados.'
        )

        expect(
            screen.getByText('Tortas Cuadradas')
        ).toBeTruthy()

        expect(
            screen.queryByRole('button', {
                name: 'Reintentar'
            })
        ).toBeNull()
    })

    it('impide crear categorías con nombre duplicado', async () => {
        render(<CategoriasAdmin />)

        await screen.findByText('Tortas Cuadradas')

        fireEvent.change(
            screen.getByLabelText('Nombre de la categoría'),
            {
                target: {
                    value: 'Tortas Cuadradas'
                }
            }
        )

        fireEvent.change(
            screen.getByLabelText('Identificador de la categoría'),
            {
                target: {
                    value: 'nueva-categoria'
                }
            }
        )

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Crear categoría'
            })
        )

        expect(
            screen.getByText(
                'Ya existe una categoría con ese nombre.'
            )
        ).toBeTruthy()

        expect(crearCategoriaApi).not.toHaveBeenCalled()
    })

    it('muestra error y permite reintentar la carga', async () => {
        obtenerCategorias
            .mockRejectedValueOnce(
                new Error('API desconectada')
            )
            .mockResolvedValueOnce(categoriasIniciales)

        render(<CategoriasAdmin />)

        expect(
            await screen.findByText(
                'No se pudieron cargar las categorías.'
            )
        ).toBeTruthy()

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Reintentar'
            })
        )

        expect(
            await screen.findByText('Tortas Cuadradas')
        ).toBeTruthy()

        expect(obtenerCategorias).toHaveBeenCalledTimes(2)
    })
})

describe('C4-05 - Cobertura adicional de CategoriasAdmin', () => {

    beforeEach(() => {
        vi.resetAllMocks()

        obtenerCategorias.mockResolvedValue(
            categoriasIniciales.map(categoria => ({
                ...categoria
            }))
        )

        crearCategoriaApi.mockResolvedValue({})
        actualizarCategoriaApi.mockResolvedValue({})
        eliminarCategoriaApi.mockResolvedValue(undefined)

        vi.spyOn(window, 'confirm').mockReturnValue(true)
        vi.spyOn(console, 'error').mockImplementation(() => {})
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    async function renderizarCategorias() {
        render(<CategoriasAdmin />)

        await screen.findByText('Tortas Cuadradas')
    }

    function completarFormulario(
        nombre = 'Pastelería Artesanal',
        slug = 'pasteleria-artesanal'
    ) {
        fireEvent.change(
            screen.getByLabelText('Nombre de la categoría'),
            { target: { value: nombre } }
        )

        fireEvent.change(
            screen.getByLabelText('Identificador de la categoría'),
            { target: { value: slug } }
        )
    }

    function enviarFormulario() {
        fireEvent.click(
            screen.getByRole('button', {
                name: 'Crear categoría'
            })
        )
    }

    function eliminarCuadradas() {
        fireEvent.click(
            screen.getByRole('button', {
                name: 'Eliminar Tortas Cuadradas'
            })
        )
    }

    // PRUEBA 12: CAMPOS OBLIGATORIOS
    it('valida los campos obligatorios del formulario', async () => {
        await renderizarCategorias()

        enviarFormulario()

        expect(
            screen.getByText('El nombre es obligatorio.')
        ).toBeInTheDocument()

        expect(
            screen.getByText('El identificador es obligatorio.')
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText('Nombre de la categoría')
        ).toHaveAttribute('aria-invalid', 'true')

        expect(
            crearCategoriaApi
        ).not.toHaveBeenCalled()
    })

    // PRUEBA 13: IDENTIFICADOR INVÁLIDO
    it('rechaza identificadores con formato incorrecto', async () => {
        await renderizarCategorias()

        completarFormulario(
            'Nueva categoría',
            'Categoria INVALIDA!'
        )

        enviarFormulario()

        expect(
            screen.getByText(
                'Utiliza letras minúsculas, números y guiones.'
            )
        ).toBeInTheDocument()

        expect(
            crearCategoriaApi
        ).not.toHaveBeenCalled()
    })

    // PRUEBA 14: IDENTIFICADOR DUPLICADO
    it('impide crear categorías con identificador duplicado', async () => {
        await renderizarCategorias()

        completarFormulario(
            'Otra categoría',
            'cuadradas'
        )

        enviarFormulario()

        expect(
            screen.getByText(
                'Ya existe una categoría con ese identificador.'
            )
        ).toBeInTheDocument()

        expect(
            crearCategoriaApi
        ).not.toHaveBeenCalled()
    })

    // PRUEBA 15: RESPUESTA INVÁLIDA AL CARGAR
    it('detecta una respuesta inválida al cargar las categorías', async () => {
        obtenerCategorias.mockResolvedValueOnce({
            mensaje: 'Respuesta inválida'
        })

        render(<CategoriasAdmin />)

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se pudieron cargar las categorías.'
        )

        expect(
            screen.getByRole('button', {
                name: 'Reintentar'
            })
        ).toBeInTheDocument()
    })

    // PRUEBA 16: INVENTARIO VACÍO
    it('muestra un mensaje cuando no existen categorías', async () => {
        obtenerCategorias.mockResolvedValueOnce([])

        render(<CategoriasAdmin />)

        expect(
            await screen.findByText(
                'No hay categorías registradas.'
            )
        ).toBeInTheDocument()

        const resumen = screen.getByRole('region', {
            name: 'Resumen de categorías'
        })

        expect(
            resumen.querySelector('p').textContent
        ).toBe('0')
    })

    // PRUEBA 17: RESPUESTA INVÁLIDA DESPUÉS DE GUARDAR
    it('detecta una respuesta inválida al actualizar el listado', async () => {
        obtenerCategorias
            .mockResolvedValueOnce(categoriasIniciales)
            .mockResolvedValueOnce({
                mensaje: 'Respuesta inválida'
            })

        await renderizarCategorias()

        completarFormulario()
        enviarFormulario()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se pudo guardar la categoría. Inténtalo nuevamente.'
        )

        expect(
            crearCategoriaApi
        ).toHaveBeenCalledTimes(1)
    })

    // PRUEBA 18: ERROR 400 CON MENSAJE DEL SERVIDOR
    it('muestra el mensaje del servidor cuando recibe un error 400', async () => {
        crearCategoriaApi.mockRejectedValueOnce({
            response: {
                status: 400,
                data: {
                    mensaje: 'Nombre de categoría inválido.'
                }
            }
        })

        await renderizarCategorias()

        completarFormulario()
        enviarFormulario()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'Nombre de categoría inválido.'
        )
    })

    // PRUEBA 19: ERROR 400 SIN MENSAJE
    it('muestra el mensaje predeterminado del error 400', async () => {
        crearCategoriaApi.mockRejectedValueOnce({
            response: {
                status: 400
            }
        })

        await renderizarCategorias()

        completarFormulario()
        enviarFormulario()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'Revisa los datos ingresados en el formulario.'
        )
    })

    // PRUEBA 20: ERROR 409 CON MENSAJE
    it('muestra el mensaje de conflicto enviado por el servidor', async () => {
        crearCategoriaApi.mockRejectedValueOnce({
            response: {
                status: 409,
                data: {
                    mensaje: 'La categoría ya está registrada.'
                }
            }
        })

        await renderizarCategorias()

        completarFormulario()
        enviarFormulario()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'La categoría ya está registrada.'
        )
    })

    // PRUEBA 21: ERROR 409 SIN MENSAJE
    it('muestra el mensaje predeterminado del error 409', async () => {
        crearCategoriaApi.mockRejectedValueOnce({
            response: {
                status: 409
            }
        })

        await renderizarCategorias()

        completarFormulario()
        enviarFormulario()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'Ya existe una categoría con ese nombre o identificador.'
        )
    })

    // PRUEBA 22: ERROR 403 AL GUARDAR
    it('informa cuando el usuario no tiene permisos para guardar', async () => {
        crearCategoriaApi.mockRejectedValueOnce({
            response: {
                status: 403
            }
        })

        await renderizarCategorias()

        completarFormulario()
        enviarFormulario()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No tienes permisos para administrar categorías.'
        )
    })

    // PRUEBA 23: ERROR GENERAL AL GUARDAR
    it('conserva los datos del formulario ante un error de guardado', async () => {
        crearCategoriaApi.mockRejectedValueOnce(
            new Error('Servidor no disponible')
        )

        await renderizarCategorias()

        completarFormulario()
        enviarFormulario()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se pudo guardar la categoría. Inténtalo nuevamente.'
        )

        expect(
            screen.getByLabelText('Nombre de la categoría')
        ).toHaveValue('Pastelería Artesanal')

        expect(
            screen.getByLabelText('Identificador de la categoría')
        ).toHaveValue('pasteleria-artesanal')

        expect(
            screen.getByRole('button', {
                name: 'Crear categoría'
            })
        ).toBeEnabled()
    })

    // PRUEBA 24: ERROR 409 AL ELIMINAR SIN MENSAJE
    it('impide eliminar categorías con productos asociados', async () => {
        eliminarCategoriaApi.mockRejectedValueOnce({
            response: {
                status: 409
            }
        })

        await renderizarCategorias()

        eliminarCuadradas()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se puede eliminar esta categoría porque tiene productos asociados.'
        )

        expect(
            screen.getByText('Tortas Cuadradas')
        ).toBeInTheDocument()
    })

    // PRUEBA 25: ERROR 403 AL ELIMINAR
    it('informa cuando el usuario no puede eliminar categorías', async () => {
        eliminarCategoriaApi.mockRejectedValueOnce({
            response: {
                status: 403
            }
        })

        await renderizarCategorias()

        eliminarCuadradas()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No tienes permisos para eliminar categorías.'
        )

        expect(
            screen.getByText('Tortas Cuadradas')
        ).toBeInTheDocument()
    })

    // PRUEBA 26: ERROR 404 AL ELIMINAR
    it('informa cuando la categoría ya no existe en el servidor', async () => {
        eliminarCategoriaApi.mockRejectedValueOnce({
            response: {
                status: 404
            }
        })

        await renderizarCategorias()

        eliminarCuadradas()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'La categoría ya no existe en el servidor.'
        )
    })

    // PRUEBA 27: ERROR GENERAL AL ELIMINAR
    it('muestra un mensaje ante un error general de eliminación', async () => {
        eliminarCategoriaApi.mockRejectedValueOnce(
            new Error('Error de conexión')
        )

        await renderizarCategorias()

        eliminarCuadradas()

        expect(
            await screen.findByRole('alert')
        ).toHaveTextContent(
            'No se pudo eliminar la categoría. Inténtalo nuevamente.'
        )

        expect(
            screen.getByText('Tortas Cuadradas')
        ).toBeInTheDocument()

        expect(
            screen.getByRole('button', {
                name: 'Eliminar Tortas Cuadradas'
            })
        ).toBeEnabled()
    })

    // PRUEBA 28: ELIMINAR CATEGORÍA EN EDICIÓN
    it('restablece el formulario al eliminar la categoría que se estaba editando', async () => {
        await renderizarCategorias()

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Editar Tortas Cuadradas'
            })
        )

        expect(
            screen.getByLabelText('Nombre de la categoría')
        ).toHaveValue('Tortas Cuadradas')

        eliminarCuadradas()

        expect(
            await screen.findByText(
                'Categoría eliminada correctamente.'
            )
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText('Nombre de la categoría')
        ).toHaveValue('')

        expect(
            screen.getByLabelText('Identificador de la categoría')
        ).toHaveValue('')

        expect(
            screen.getByRole('button', {
                name: 'Crear categoría'
            })
        ).toBeInTheDocument()

        expect(
            screen.queryByText('Tortas Cuadradas')
        ).not.toBeInTheDocument()
    })

    // PRUEBA 29: GUARDADO EN PROGRESO
    it('deshabilita los controles mientras guarda una categoría', async () => {
        let resolverGuardado

        crearCategoriaApi.mockReturnValueOnce(
            new Promise(resolve => {
                resolverGuardado = resolve
            })
        )

        await renderizarCategorias()

        completarFormulario()
        enviarFormulario()

        expect(
            screen.getByRole('button', {
                name: 'Guardando...'
            })
        ).toBeDisabled()

        expect(
            screen.getByLabelText('Nombre de la categoría')
        ).toBeDisabled()

        expect(
            screen.getByLabelText('Identificador de la categoría')
        ).toBeDisabled()

        expect(
            screen.getByRole('button', {
                name: 'Editar Tortas Cuadradas'
            })
        ).toBeDisabled()

        expect(
            screen.getByRole('button', {
                name: 'Eliminar Tortas Cuadradas'
            })
        ).toBeDisabled()

        resolverGuardado({})

        expect(
            await screen.findByText(
                'Categoría creada correctamente.'
            )
        ).toBeInTheDocument()

        expect(
            screen.getByRole('button', {
                name: 'Crear categoría'
            })
        ).toBeEnabled()
    })

    // PRUEBA 30: ELIMINACIÓN EN PROGRESO
    it('deshabilita las acciones mientras elimina una categoría', async () => {
        let resolverEliminacion

        eliminarCategoriaApi.mockReturnValueOnce(
            new Promise(resolve => {
                resolverEliminacion = resolve
            })
        )

        await renderizarCategorias()

        eliminarCuadradas()

        const botonEliminar = screen.getByRole('button', {
            name: 'Eliminar Tortas Cuadradas'
        })

        expect(botonEliminar).toBeDisabled()

        expect(botonEliminar).toHaveTextContent(
            'Eliminando...'
        )

        expect(
            screen.getByRole('button', {
                name: 'Crear categoría'
            })
        ).toBeDisabled()

        expect(
            screen.getByRole('button', {
                name: 'Editar Tortas Circulares'
            })
        ).toBeDisabled()

        expect(
            screen.getByRole('button', {
                name: 'Eliminar Tortas Circulares'
            })
        ).toBeDisabled()

        resolverEliminacion()

        expect(
            await screen.findByText(
                'Categoría eliminada correctamente.'
            )
        ).toBeInTheDocument()

        expect(
            screen.queryByText('Tortas Cuadradas')
        ).not.toBeInTheDocument()

        expect(
            screen.getByRole('button', {
                name: 'Crear categoría'
            })
        ).toBeEnabled()
    })
})
