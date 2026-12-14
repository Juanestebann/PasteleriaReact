import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CampoFormulario from './CampoFormulario'

describe('S03 - CampoFormulario', () => {

    it('asocia la etiqueta con el campo', () => {
        render(<CampoFormulario id="nombre" etiqueta="Nombre" valor="" onChange={() => {}} />)

        // getByLabelText solo encuentra el campo si el label tiene el htmlFor correcto
        expect(screen.getByLabelText('Nombre')).toHaveAttribute('id', 'nombre')
    })

    it('muestra el error como alerta y marca el campo como inválido', () => {
        render(
            <CampoFormulario id="correo" etiqueta="Correo" valor="" onChange={() => {}} error="El correo es obligatorio." />
        )

        expect(screen.getByRole('alert')).toHaveTextContent('El correo es obligatorio.')
        expect(screen.getByLabelText('Correo')).toHaveAttribute('aria-invalid', 'true')
    })
})

// S4-05: accesibilidad agregada en S4-04
describe('S4-05 - CampoFormulario accesible', () => {

    it('enlaza la ayuda con aria-describedby para el lector de pantalla', () => {
        render(<CampoFormulario id="run" etiqueta="RUN" valor="" onChange={() => {}} ayuda="Sin puntos ni guion." />)

        const campo = screen.getByLabelText('RUN')
        expect(campo).toHaveAccessibleDescription('Sin puntos ni guion.')
    })

    it('con error, la descripción incluye la ayuda y el error', () => {
        render(
            <CampoFormulario id="run" etiqueta="RUN" valor="" onChange={() => {}}
                ayuda="Sin puntos ni guion." error="El RUN es obligatorio." />
        )

        expect(screen.getByLabelText('RUN')).toHaveAccessibleDescription('Sin puntos ni guion. El RUN es obligatorio.')
    })

    it('marca los campos obligatorios con aria-required', () => {
        render(<CampoFormulario id="nombre" etiqueta="Nombre" valor="" onChange={() => {}} requerido />)

        expect(screen.getByLabelText('Nombre')).toHaveAttribute('aria-required', 'true')
    })

    it('avisa cuando el usuario sale del campo (onBlur)', async () => {
        const usuario = userEvent.setup()
        const onBlur = vi.fn()
        render(<CampoFormulario id="nombre" etiqueta="Nombre" valor="" onChange={() => {}} onBlur={onBlur} />)

        await usuario.click(screen.getByLabelText('Nombre'))
        await usuario.tab()

        expect(onBlur).toHaveBeenCalledTimes(1)
    })

    it('puede mostrarse como área de texto', () => {
        render(<CampoFormulario id="mensaje" etiqueta="Mensaje" tipo="textarea" valor="" onChange={() => {}} />)

        expect(screen.getByLabelText('Mensaje').tagName).toBe('TEXTAREA')
    })
})