// Organismo: formulario de contacto.
// S4-04: usa el mismo átomo CampoFormulario y las reglas de utils/validaciones.js
// que el resto de los formularios (antes repetía su propia validación de correo).
// Valida al salir de cada campo, muestra ayudas y un contador de caracteres del mensaje,
// y si hay errores al enviar, lleva el foco al primero.
import { useState } from 'react'
import CampoFormulario from '../atomos/CampoFormulario'
import { validarContacto, DOMINIOS_PERMITIDOS } from '../../utils/validaciones'
import { useValidacionFormulario } from '../../utils/useValidacionFormulario'

const valoresIniciales = { nombre: '', correo: '', asunto: '', mensaje: '' }
const MAXIMO_MENSAJE = 500

function FormularioContacto() {
    const [datos, setDatos] = useState(valoresIniciales)
    const [aviso, setAviso] = useState('')
    const { errores, alCambiar, alSalir, validarTodo } = useValidacionFormulario(validarContacto)

    function actualizarCampo(evento) {
        const { name, value } = evento.target
        const nuevos = { ...datos, [name]: value }
        setDatos(nuevos)
        alCambiar(name, nuevos)
        setAviso('')
    }

    function salirDelCampo(evento) {
        alSalir(evento.target.name, datos)
    }

    function enviarFormulario(evento) {
        evento.preventDefault()
        setAviso('')
        if (!validarTodo(datos)) return
        // No hay API de contacto: validar no significa que se haya enviado un mensaje.
        setAviso('Formulario validado correctamente. El envío de mensajes todavía no está disponible.')
    }

    return (
        <article id="formulario-contacto">
            <h2>Envíanos un mensaje</h2>
            <form id="formulario" className="formulario-contacto" noValidate onSubmit={enviarFormulario}>
                <CampoFormulario
                    id="nombre"
                    etiqueta="Nombre completo"
                    valor={datos.nombre}
                    onChange={actualizarCampo}
                    onBlur={salirDelCampo}
                    error={errores.nombre}
                    placeholder="Ingrese su nombre"
                    autoComplete="name"
                    maxLength={100}
                    requerido
                />
                <CampoFormulario
                    id="correo"
                    etiqueta="Correo electrónico"
                    tipo="email"
                    valor={datos.correo}
                    onChange={actualizarCampo}
                    onBlur={salirDelCampo}
                    error={errores.correo}
                    placeholder="ejemplo@gmail.com"
                    autoComplete="email"
                    inputMode="email"
                    maxLength={100}
                    requerido
                    ayuda={`Solo correos ${DOMINIOS_PERMITIDOS.join(', ')}.`}
                />
                <CampoFormulario
                    id="asunto"
                    etiqueta="Asunto"
                    valor={datos.asunto}
                    onChange={actualizarCampo}
                    onBlur={salirDelCampo}
                    error={errores.asunto}
                    placeholder="Ingrese el asunto"
                    autoComplete="off"
                    maxLength={100}
                    ayuda="Opcional."
                />
                <CampoFormulario
                    id="mensaje"
                    etiqueta="Mensaje"
                    tipo="textarea"
                    valor={datos.mensaje}
                    onChange={actualizarCampo}
                    onBlur={salirDelCampo}
                    error={errores.mensaje}
                    placeholder="Escriba su mensaje"
                    maxLength={MAXIMO_MENSAJE}
                    filas={5}
                    requerido
                    ayuda={`Entre 10 y ${MAXIMO_MENSAJE} caracteres (${datos.mensaje.length}/${MAXIMO_MENSAJE}).`}
                />
                <button type="submit" className="btn btn-oscuro">Enviar mensaje</button>
                <p id="mensaje-exito" role="status" aria-live="polite">{aviso}</p>
            </form>
        </article>
    )
}

export default FormularioContacto