import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioLogin from './FormularioLogin'

describe('S05 - FormularioLogin', () => {

    it('muestra dos errores al enviar el formulario vacío y no intenta iniciar sesión', async () => {
        const usuario = userEvent.setup()
        const onIniciarSesion = vi.fn()

        render(<FormularioLogin onIniciarSesion={onIniciarSesion} />)
        await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

        expect(screen.getAllByRole('alert')).toHaveLength(2)
        expect(onIniciarSesion).not.toHaveBeenCalled()
    })

    it('rechaza un correo con dominio no permitido', async () => {
        const usuario = userEvent.setup()
        render(<FormularioLogin onIniciarSesion={vi.fn()} />)

        await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@hotmail.com')
        await usuario.type(screen.getByLabelText('Contraseña'), 'clave123')
        await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

        expect(screen.getByText('Ingrese un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.')).toBeInTheDocument()
    })

    it('rechaza una contraseña de menos de 4 caracteres', async () => {
        const usuario = userEvent.setup()
        render(<FormularioLogin onIniciarSesion={vi.fn()} />)

        await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@gmail.com')
        await usuario.type(screen.getByLabelText('Contraseña'), '123')
        await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

        expect(screen.getByText('La contraseña debe tener entre 4 y 10 caracteres.')).toBeInTheDocument()
    })

    it('con datos válidos avisa hacia arriba con el correo en minúsculas', async () => {
        const usuario = userEvent.setup()
        // El mock simula que las credenciales son correctas
        const onIniciarSesion = vi.fn().mockReturnValue(true)

        render(<FormularioLogin onIniciarSesion={onIniciarSesion} />)
        await usuario.type(screen.getByLabelText('Correo electrónico'), 'ADMIN@gmail.com')
        await usuario.type(screen.getByLabelText('Contraseña'), 'admin123')
        await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

        expect(onIniciarSesion).toHaveBeenCalledWith({ correo: 'admin@gmail.com', contrasena: 'admin123' })
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('muestra un mensaje cuando las credenciales no son correctas', async () => {
        const usuario = userEvent.setup()
        // El mock simula credenciales incorrectas
        const onIniciarSesion = vi.fn().mockReturnValue(false)

        render(<FormularioLogin onIniciarSesion={onIniciarSesion} />)
        await usuario.type(screen.getByLabelText('Correo electrónico'), 'admin@gmail.com')
        await usuario.type(screen.getByLabelText('Contraseña'), 'equivocada')
        await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

        expect(screen.getByRole('alert')).toHaveTextContent('El email o la contraseña no son correctos.')
    })
     // S3-09: si onIniciarSesion devuelve un texto (por ejemplo, sin conexión), se muestra ese texto
    it('muestra el mensaje que devuelve la página cuando la API falla', async () => {
        const usuario = userEvent.setup()
        const onIniciarSesion = vi.fn().mockResolvedValue('No hay conexión con el servidor.')

        render(<FormularioLogin onIniciarSesion={onIniciarSesion} />)
        await usuario.type(screen.getByLabelText('Correo electrónico'), 'admin@gmail.com')
        await usuario.type(screen.getByLabelText('Contraseña'), 'admin123')
        await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

        expect(await screen.findByRole('alert')).toHaveTextContent('No hay conexión con el servidor.')
    })
})

// S4-05: validación al salir del campo y foco (S4-04)
describe('S4-05 - FormularioLogin validación en vivo', () => {

    it('muestra el error del correo al salir del campo, sin apretar el botón', async () => {
        const usuario = userEvent.setup()
        render(<FormularioLogin onIniciarSesion={vi.fn()} />)

        await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@hotmail.com')
        await usuario.tab()

        expect(screen.getByRole('alert')).toHaveTextContent('Ingrese un correo @duoc.cl')
    })

    it('mientras escribe por primera vez no muestra errores', async () => {
        const usuario = userEvent.setup()
        render(<FormularioLogin onIniciarSesion={vi.fn()} />)

        await usuario.type(screen.getByLabelText('Correo electrónico'), 'ana@')

        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('al corregir el campo el error desaparece mientras escribe', async () => {
        const usuario = userEvent.setup()
        render(<FormularioLogin onIniciarSesion={vi.fn()} />)

        const correo = screen.getByLabelText('Correo electrónico')
        await usuario.type(correo, 'ana@hotmail.com')
        await usuario.tab()
        await usuario.clear(correo)
        await usuario.type(correo, 'ana@gmail.com')

        // (la contraseña sí puede mostrar su error: el usuario ya pasó por ella)
        expect(screen.queryByText(/Ingrese un correo @duoc.cl/)).not.toBeInTheDocument()
    })

    it('al enviar con errores lleva el foco al primer campo inválido', async () => {
        const usuario = userEvent.setup()
        render(<FormularioLogin onIniciarSesion={vi.fn()} />)

        await usuario.type(screen.getByLabelText('Contraseña'), 'clave123')
        await usuario.click(screen.getByRole('button', { name: 'Iniciar sesión' }))

        expect(screen.getByLabelText('Correo electrónico')).toHaveFocus()
    })
})