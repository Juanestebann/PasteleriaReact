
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
    cleanup,
    act
} from '@testing-library/react'

import { MemoryRouter } from 'react-router'
import '@testing-library/jest-dom/vitest'

import SubirAlInicio from './SubirAlInicio'

beforeEach(() => {
    vi.useFakeTimers()

    vi.spyOn(window, 'scrollTo')
        .mockImplementation(() => {})
})

afterEach(() => {
    cleanup()
    vi.clearAllTimers()
    vi.useRealTimers()
    vi.restoreAllMocks()
})

function renderizarComponente(ruta, contenido = null) {
    return render(
        <MemoryRouter initialEntries={[ruta]}>
            <SubirAlInicio />
            {contenido}
        </MemoryRouter>
    )
}

describe('C4-05 - SubirAlInicio', () => {

    // PRUEBA 1: SUBIR AL INICIO
    it('sube al inicio cuando la ruta no tiene hash', () => {
        renderizarComponente('/productos')

        expect(window.scrollTo).toHaveBeenCalledTimes(1)

        expect(window.scrollTo).toHaveBeenCalledWith({
            top: 0,
            left: 0,
            behavior: 'instant'
        })
    })

    // PRUEBA 2: COMPONENTE SIN CONTENIDO VISUAL
    it('no genera contenido visual propio', () => {
        const { container } = renderizarComponente('/')

        expect(container).toBeEmptyDOMElement()
    })

    // PRUEBA 3: NAVEGACIÓN HACIA UNA SECCIÓN
    it('desplaza suavemente hacia la sección indicada', () => {
        renderizarComponente(
            '/#promocion',
            <section
                id="promocion"
                data-testid="promocion"
            />
        )

        const seccion = screen.getByTestId('promocion')

        seccion.scrollIntoView = vi.fn()

        expect(window.scrollTo).not.toHaveBeenCalled()

        act(() => {
            vi.advanceTimersByTime(60)
        })

        expect(
            seccion.scrollIntoView
        ).toHaveBeenCalledWith({
            behavior: 'smooth',
            block: 'start'
        })
    })

    // PRUEBA 4: SECCIÓN INEXISTENTE
    it('no genera errores si la sección no existe', () => {
        renderizarComponente('/#inexistente')

        expect(() => {
            act(() => {
                vi.advanceTimersByTime(60)
            })
        }).not.toThrow()

        expect(window.scrollTo).not.toHaveBeenCalled()
    })

    // PRUEBA 5: SCROLL NO DISPONIBLE
    it('no genera errores si scrollIntoView no está disponible', () => {
        renderizarComponente(
            '/#promocion',
            <section
                id="promocion"
                data-testid="promocion"
            />
        )

        const seccion = screen.getByTestId('promocion')

        seccion.scrollIntoView = undefined

        expect(() => {
            act(() => {
                vi.advanceTimersByTime(60)
            })
        }).not.toThrow()
    })

    // PRUEBA 6: HASH CODIFICADO
    it('decodifica correctamente el identificador de la sección', () => {
        renderizarComponente(
            '/#promoci%C3%B3n',
            <section
                id="promoción"
                data-testid="seccion-codificada"
            />
        )

        const seccion = screen.getByTestId(
            'seccion-codificada'
        )

        seccion.scrollIntoView = vi.fn()

        act(() => {
            vi.advanceTimersByTime(60)
        })

        expect(
            seccion.scrollIntoView
        ).toHaveBeenCalledTimes(1)
    })

    // PRUEBA 7: LIMPIEZA DEL TEMPORIZADOR
    it('cancela el temporizador al desmontar el componente', () => {
        const { unmount } = renderizarComponente(
            '/#promocion',
            <section
                id="promocion"
                data-testid="promocion"
            />
        )

        const seccion = screen.getByTestId('promocion')

        const desplazar = vi.fn()

        seccion.scrollIntoView = desplazar

        const limpiarTemporizador = vi.spyOn(
            globalThis,
            'clearTimeout'
        )

        unmount()

        expect(
            limpiarTemporizador
        ).toHaveBeenCalled()

        act(() => {
            vi.advanceTimersByTime(60)
        })

        expect(desplazar).not.toHaveBeenCalled()
    })
})
