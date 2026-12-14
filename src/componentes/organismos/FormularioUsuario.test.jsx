import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioUsuario from './FormularioUsuario'

// Llena el formulario de registro con datos válidos.
// Se puede cambiar cualquier campo pasando "cambios".
async function llenarRegistro(usuario, cambios = {}) {
    const datos = {
        run: '123456785',
        nombre: 'José',
        apellidos: 'Cardoza',
        correo: 'jose@duoc.cl',
        direccion: 'Av. Los Carrera 123',
        contrasena: 'clave123',
        confirmar: 'clave123',
        ...cambios,
    }
    await usuario.type(screen.getByLabelText('RUN'), datos.run)
    await usuario.type(screen.getByLabelText('Nombre'), datos.nombre)
    await usuario.type(screen.getByLabelText('Apellidos'), datos.apellidos)
    await usuario.type(screen.getByLabelText('Correo electrónico'), datos.correo)
    await usuario.selectOptions(screen.getByLabelText('Región'), 'Región del Biobío')
    await usuario.selectOptions(screen.getByLabelText('Comuna'), 'Concepción')
    await usuario.type(screen.getByLabelText('Dirección'), datos.direccion)
    await usuario.type(screen.getByLabelText('Contraseña'), datos.contrasena)
    await usuario.type(screen.getByLabelText('Confirmar contraseña'), datos.confirmar)
}

describe('S07 - FormularioUsuario', () => {

    it('registra un cliente válido y lo entrega con tipo Cliente', async () => {
        const usuario = userEvent.setup()
        const onGuardar = vi.fn()

        render(<FormularioUsuario modo="registro" onGuardar={onGuardar} mensajeExito="Usuario creado exitosamente." />)
        await llenarRegistro(usuario)
        await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

        expect(onGuardar).toHaveBeenCalledTimes(1)
        expect(onGuardar.mock.calls[0][0]).toMatchObject({
            run: '123456785',
            correo: 'jose@duoc.cl',
            comuna: 'Concepción',
            tipoUsuario: 'Cliente',
        })
        // La confirmación de contraseña no se guarda
        expect(onGuardar.mock.calls[0][0]).not.toHaveProperty('confirmarContrasena')
        expect(screen.getByRole('status')).toHaveTextContent('Usuario creado exitosamente.')
    })

    it('no guarda si el RUN es inválido o las contraseñas no coinciden', async () => {
        const usuario = userEvent.setup()
        const onGuardar = vi.fn()

        render(<FormularioUsuario modo="registro" onGuardar={onGuardar} />)
        await llenarRegistro(usuario, { run: '123456789', confirmar: 'otraClave' })
        await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

        expect(onGuardar).not.toHaveBeenCalled()
        expect(screen.getByText('Ingrese un RUN válido, sin puntos ni guion.')).toBeInTheDocument()
        expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument()
    })

    it('avisa cuando el RUN ya está registrado', async () => {
        const usuario = userEvent.setup()
        const existentes = [{ run: '123456785', correo: 'otro@gmail.com' }]

        render(<FormularioUsuario modo="registro" usuariosExistentes={existentes} onGuardar={vi.fn()} />)
        await llenarRegistro(usuario)
        await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

        expect(screen.getByText('Este RUN ya se encuentra registrado.')).toBeInTheDocument()
    })

    it('en modo editar bloquea el RUN y no muestra campos de contraseña', () => {
        const usuarioExistente = {
            run: '111111111',
            nombre: 'Administrador',
            apellidos: 'Mil Sabores',
            correo: 'admin@gmail.com',
            region: 'Región del Biobío',
            comuna: 'Concepción',
            direccion: 'Av. San Martín 1234',
            tipoUsuario: 'Administrador',
        }

        render(<FormularioUsuario modo="editar" usuarioInicial={usuarioExistente} onGuardar={vi.fn()} textoBoton="Guardar cambios" />)

        expect(screen.getByLabelText('RUN')).toBeDisabled()
        expect(screen.getByLabelText('RUN')).toHaveValue('111111111')
        expect(screen.getByLabelText('Rol')).toHaveValue('Administrador')
        expect(screen.queryByLabelText('Contraseña')).not.toBeInTheDocument()
    })
})

// S4-05: validación al salir del campo, ayudas, autocompletado y región/comuna (S4-04)
describe('S4-05 - FormularioUsuario validación y accesibilidad', () => {

    it('valida el RUN al salir del campo y lo limpia al corregirlo', async () => {
        const usuario = userEvent.setup()
        render(<FormularioUsuario modo="registro" onGuardar={vi.fn()} />)

        const run = screen.getByLabelText('RUN')
        await usuario.type(run, '123456789')
        await usuario.tab()
        expect(screen.getByText('Ingrese un RUN válido, sin puntos ni guion.')).toBeInTheDocument()

        await usuario.clear(run)
        await usuario.type(run, '123456785')
        expect(screen.queryByText('Ingrese un RUN válido, sin puntos ni guion.')).not.toBeInTheDocument()
    })

    it('"Confirmar contraseña" se actualiza cuando cambia la contraseña', async () => {
        const usuario = userEvent.setup()
        render(<FormularioUsuario modo="registro" onGuardar={vi.fn()} />)

        const contrasena = screen.getByLabelText('Contraseña')
        await usuario.type(contrasena, 'clave1')
        await usuario.type(screen.getByLabelText('Confirmar contraseña'), 'clave2')
        await usuario.tab()
        expect(screen.getByText('Las contraseñas no coinciden.')).toBeInTheDocument()

        await usuario.clear(contrasena)
        await usuario.type(contrasena, 'clave2')
        expect(screen.queryByText('Las contraseñas no coinciden.')).not.toBeInTheDocument()
    })

    it('muestra ayudas de formato enlazadas a cada campo', () => {
        render(<FormularioUsuario modo="registro" onGuardar={vi.fn()} />)

        expect(screen.getByLabelText('RUN')).toHaveAccessibleDescription(/Sin puntos ni guion/)
        expect(screen.getByLabelText('Correo electrónico')).toHaveAccessibleDescription(/@duoc.cl/)
        expect(screen.getByLabelText('Contraseña')).toHaveAccessibleDescription('Entre 4 y 10 caracteres.')
    })

    it('la comuna queda deshabilitada hasta elegir una región', async () => {
        const usuario = userEvent.setup()
        render(<FormularioUsuario modo="registro" onGuardar={vi.fn()} />)

        expect(screen.getByLabelText('Comuna')).toBeDisabled()
        await usuario.selectOptions(screen.getByLabelText('Región'), 'Región del Biobío')
        expect(screen.getByLabelText('Comuna')).toBeEnabled()
    })

    it('en el registro sugiere los datos del usuario; en el panel no', () => {
        const { unmount } = render(<FormularioUsuario modo="registro" onGuardar={vi.fn()} />)
        expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('autocomplete', 'email')
        expect(screen.getByLabelText('Región')).toHaveAttribute('autocomplete', 'address-level1')
        unmount()

        render(<FormularioUsuario modo="nuevo" onGuardar={vi.fn()} textoBoton="Crear usuario" />)
        expect(screen.getByLabelText('Correo electrónico')).toHaveAttribute('autocomplete', 'off')
        expect(screen.getByLabelText('Región')).toHaveAttribute('autocomplete', 'off')
    })

    it('al enviar vacío no guarda y deja el foco en el RUN', async () => {
        const usuario = userEvent.setup()
        const onGuardar = vi.fn()
        render(<FormularioUsuario modo="registro" onGuardar={onGuardar} />)

        await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

        expect(onGuardar).not.toHaveBeenCalled()
        expect(screen.getByLabelText('RUN')).toHaveFocus()
    })

    it('si la API responde 400, muestra el error bajo el campo y lo enfoca', async () => {
        const usuario = userEvent.setup()
        const errorApi = {
            response: { status: 400, data: { status: 400, mensaje: 'Revisa los datos marcados',
                campos: { correo: 'El correo ya está registrado.' } } },
        }
        const onGuardar = vi.fn().mockRejectedValue(errorApi)
        render(<FormularioUsuario modo="registro" onGuardar={onGuardar} />)

        await llenarRegistro(usuario)
        await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }))

        expect(await screen.findByText('El correo ya está registrado.')).toBeInTheDocument()
        expect(screen.getByLabelText('Correo electrónico')).toHaveFocus()
    })
})