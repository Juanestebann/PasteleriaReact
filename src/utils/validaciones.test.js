import { describe, it, expect } from 'vitest'
import { validarRun, validarCorreo, validarContrasena, validarConfirmacion, validarContacto } from './validaciones'

describe('S01 - Validaciones', () => {

    it('acepta un RUN con dígito verificador correcto', () => {
        expect(validarRun('123456785')).toBe('')
    })

    it('rechaza un RUN con dígito verificador incorrecto', () => {
        expect(validarRun('123456789')).toBe('Ingrese un RUN válido, sin puntos ni guion.')
    })

    it('acepta los tres dominios de correo permitidos', () => {
        expect(validarCorreo('ana@duoc.cl')).toBe('')
        expect(validarCorreo('profe@profesor.duoc.cl')).toBe('')
        expect(validarCorreo('ana@gmail.com')).toBe('')
    })

    it('rechaza un correo con otro dominio', () => {
        expect(validarCorreo('ana@hotmail.com')).toBe('Ingrese un correo @duoc.cl, @profesor.duoc.cl o @gmail.com.')
    })

    it('exige una contraseña de 4 a 10 caracteres', () => {
        expect(validarContrasena('123')).toBe('La contraseña debe tener entre 4 y 10 caracteres.')
        expect(validarContrasena('1234')).toBe('')
    })

    it('detecta cuando las contraseñas no coinciden', () => {
        expect(validarConfirmacion('clave123', 'clave124')).toBe('Las contraseñas no coinciden.')
    })
})

// S4-05: reglas del formulario de contacto (S4-04)
describe('S4-05 - validarContacto', () => {
    const valido = { nombre: 'Ana Pérez', correo: 'ana@gmail.com', asunto: '', mensaje: 'Quiero cotizar una torta' }

    it('no devuelve errores con datos válidos y asunto vacío', () => {
        expect(validarContacto(valido)).toEqual({})
    })

    it('exige nombre, correo y mensaje', () => {
        const errores = validarContacto({ nombre: ' ', correo: '', asunto: '', mensaje: '' })

        expect(errores.nombre).toBe('El nombre es obligatorio.')
        expect(errores.correo).toBe('El correo es obligatorio.')
        expect(errores.mensaje).toBe('El mensaje es obligatorio.')
        expect(errores.asunto).toBeUndefined()
    })

    it('usa la misma regla de dominios que el registro', () => {
        expect(validarContacto({ ...valido, correo: 'ana@hotmail.com' }).correo)
            .toBe(validarCorreo('ana@hotmail.com'))
    })

    it('controla los largos mínimos y máximos', () => {
        const errores = validarContacto({
            nombre: 'Al',
            correo: 'ana@gmail.com',
            asunto: 'a'.repeat(101),
            mensaje: 'corto',
        })

        expect(errores.nombre).toBe('El nombre debe tener al menos 3 caracteres.')
        expect(errores.asunto).toBe('El asunto no puede superar los 100 caracteres.')
        expect(errores.mensaje).toBe('El mensaje debe tener al menos 10 caracteres.')
        expect(validarContacto({ ...valido, mensaje: 'x'.repeat(501) }).mensaje)
            .toBe('El mensaje no puede superar los 500 caracteres.')
    })

    it('valida la contraseña entre 4 y 10 caracteres', () => {
        expect(validarContrasena('1234')).toBe('')
        expect(validarContrasena('12345678901')).toBe('La contraseña debe tener entre 4 y 10 caracteres.')
    })
})