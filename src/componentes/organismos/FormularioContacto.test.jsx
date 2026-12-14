// @vitest-environment jsdom

import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import FormularioContacto from './FormularioContacto'

afterEach(() => {
    cleanup()
})
describe('FormularioContacto', () => {
    it('muestra errores cuando los campos obligatorios están vacíos', () => {
        render(<FormularioContacto />)
        fireEvent.click(screen.getByRole('button', { name: /enviar mensaje/i }))
        expect(screen.getByText('El nombre es obligatorio.')).toBeTruthy()
        expect(screen.getByText('El correo es obligatorio.')).toBeTruthy()
        expect(screen.getByText('El mensaje es obligatorio.')).toBeTruthy()
    })

    it('valida el dominio del correo y el largo del mensaje', () => {
        render(<FormularioContacto />)
        fireEvent.change(screen.getByLabelText('Nombre completo'), { target: { value: 'Juan' } })
        fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'juan@otro.cl' } })
        fireEvent.change(screen.getByLabelText('Mensaje'), { target: { value: 'corto' } })
        fireEvent.click(screen.getByRole('button', { name: /enviar mensaje/i }))
        expect(screen.getByText(/Ingrese un correo @duoc.cl/)).toBeTruthy()
        expect(screen.getByText('El mensaje debe tener al menos 10 caracteres.')).toBeTruthy()
    })

    it('no confirma un envío real sin servidor', () => {
        render(<FormularioContacto />)
        fireEvent.change(screen.getByLabelText('Nombre completo'), { target: { value: 'Juan Núñez' } })
        fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'juan@gmail.com' } })
        fireEvent.change(screen.getByLabelText('Mensaje'), { target: { value: 'Consulta sobre productos' } })
        fireEvent.click(screen.getByRole('button', { name: /enviar mensaje/i }))
        expect(screen.getByRole('status').textContent).toMatch(/todavía no está disponible/)
    })
})

// S4-05: ayudas, contador y foco (S4-04)
describe('S4-05 - FormularioContacto accesible', () => {
    it('muestra el contador de caracteres del mensaje', () => {
        render(<FormularioContacto />)
        fireEvent.change(screen.getByLabelText('Mensaje'), { target: { value: 'Hola mundo' } })
        expect(screen.getByText('Entre 10 y 500 caracteres (10/500).')).toBeTruthy()
    })

    it('valida el correo al salir del campo', () => {
        render(<FormularioContacto />)
        const correo = screen.getByLabelText('Correo electrónico')
        fireEvent.change(correo, { target: { value: 'juan@otro.cl' } })
        fireEvent.blur(correo)
        expect(screen.getByRole('alert').textContent).toMatch(/Ingrese un correo @duoc.cl/)
    })

    it('al enviar con errores lleva el foco al primer campo inválido', () => {
        render(<FormularioContacto />)
        fireEvent.change(screen.getByLabelText('Nombre completo'), { target: { value: 'Juan Núñez' } })
        fireEvent.click(screen.getByRole('button', { name: /enviar mensaje/i }))
        expect(document.activeElement).toBe(screen.getByLabelText('Correo electrónico'))
    })

    it('el asunto es opcional y no muestra error vacío', () => {
        render(<FormularioContacto />)
        fireEvent.change(screen.getByLabelText('Nombre completo'), { target: { value: 'Juan Núñez' } })
        fireEvent.change(screen.getByLabelText('Correo electrónico'), { target: { value: 'juan@gmail.com' } })
        fireEvent.change(screen.getByLabelText('Mensaje'), { target: { value: 'Consulta sobre productos' } })
        fireEvent.click(screen.getByRole('button', { name: /enviar mensaje/i }))
        expect(screen.queryByRole('alert')).toBeNull()
    })
})