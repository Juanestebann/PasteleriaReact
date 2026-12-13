// Organismo: formulario de usuario reutilizable en tres modos.
//   'registro' → página pública de registro (crea un Cliente)
//   'nuevo'    → administrador crea un usuario y elige su tipo
//   'editar'   → administrador edita: el RUN queda bloqueado y no se pide contraseña
//
// En la versión HTML esto eran 3 archivos (registro.js, nuevo-usuario.js y editar-usuario.js)
// con ~3.000 líneas que repetían las mismas validaciones y la lista de regiones.
//
// S4-04: cada campo se valida al salir de él y, desde ahí, mientras se escribe.
// Los campos tienen ayuda (formato esperado), aria-required y el autocompletado correcto:
// en el registro el navegador puede sugerir los datos del propio usuario;
// en el panel (nuevo/editar) se desactiva, porque el administrador escribe datos de otra persona.
import { useCallback, useEffect, useRef, useState } from 'react'
import CampoFormulario from '../atomos/CampoFormulario'
import SelectorRegionComuna from '../moleculas/SelectorRegionComuna'
import { validarUsuario, DOMINIOS_PERMITIDOS } from '../../utils/validaciones'
import { useValidacionFormulario, enfocarPrimerError } from '../../utils/useValidacionFormulario'
import { camposModificados } from '../../utils/usuarios'
import { mensajeDeError, erroresDeCampos } from '../../servicios/errores'

const TIPOS_USUARIO = ['Administrador', 'Cliente', 'Vendedor']

const usuarioVacio = {
    run: '',
    nombre: '',
    apellidos: '',
    correo: '',
    fechaNacimiento: '',
    region: '',
    comuna: '',
    direccion: '',
    contrasena: '',
    confirmarContrasena: '',
    tipoUsuario: '',
}

// Bloque del formulario del administrador: ícono + título + descripción + campos
function SeccionFormulario({ icono, titulo, descripcion, children }) {
    return (
        <section className="seccion-formulario">
            <header className="seccion-cabecera">
                <span className="seccion-icono" aria-hidden="true">
                    {icono}
                </span>
                <div>
                    <h3>{titulo}</h3>
                    <p>{descripcion}</p>
                </div>
            </header>
            {children}
        </section>
    )
}

// Cada modo conserva el id y la clase que espera el CSS migrado
const configuracionPorModo = {
    registro: { idFormulario: 'formulario-registro', clase: 'formulario-acceso' },
    nuevo: { idFormulario: 'formulario-nuevo-usuario', clase: 'formulario-usuario' },
    editar: { idFormulario: 'formulario-editar-usuario', clase: 'formulario-usuario' },
}

function FormularioUsuario({
    modo = 'registro',
    usuarioInicial = null,
    usuariosExistentes = [],
    onGuardar,
    onCancelar,
    textoBoton = 'Crear cuenta',
    textoEnviando = 'Guardando…',
    mensajeExito = '',
    onCambio,
}) {
    const [datos, setDatos] = useState({ ...usuarioVacio, ...usuarioInicial, confirmarContrasena: '' })
    // Copia siempre al día de los datos: región y comuna cambian dos veces seguidas
    const datosActuales = useRef(datos)
    const [guardado, setGuardado] = useState(false)
    // S3-09: estado mientras se espera a la API y mensaje general de error (409, sin conexión...)
    const [enviando, setEnviando] = useState(false)
    const [errorGeneral, setErrorGeneral] = useState('')

    const { idFormulario, clase } = configuracionPorModo[modo]
    const esAdmin = modo !== 'registro'
    const pideContrasena = modo !== 'editar'

    const validar = useCallback(
        (valores) => validarUsuario(valores, { modo, usuariosExistentes }),
        [modo, usuariosExistentes]
    )
    const { errores, setErrores, alCambiar, alSalir, validarTodo } = useValidacionFormulario(validar)

    // En el panel no se sugieren los datos guardados del administrador
    const autocompletar = (valor) => (esAdmin ? 'off' : valor)

    // En editar se marca qué campos cambiaron respecto del usuario original
    const cambios = modo === 'editar' ? camposModificados(usuarioInicial, datos) : []
    const fueModificado = (campo) => cambios.includes(campo)

    // Avisa hacia arriba cada cambio, para la vista previa de la página
    useEffect(() => {
        if (onCambio) onCambio(datos)
    }, [datos, onCambio])

    // Actualiza un campo por su nombre y lo valida si ya fue tocado
    function cambiarValor(campo, valor) {
        const nuevos = { ...datosActuales.current, [campo]: valor }
        datosActuales.current = nuevos
        setDatos(nuevos)
        alCambiar(campo, nuevos)
        setGuardado(false)
        setErrorGeneral('')
    }

    function actualizarCampo(evento) {
        cambiarValor(evento.target.name, evento.target.value)
    }

    // Al salir de un campo se valida
    function salirDelCampo(campo) {
        alSalir(campo, datosActuales.current)
    }

    function salirDelInput(evento) {
        salirDelCampo(evento.target.name)
    }

    async function enviarFormulario(evento) {
        evento.preventDefault()
        if (enviando) return
        if (!validarTodo(datos)) return

        // Se arma el usuario limpio que se entrega hacia arriba (sin la confirmación)
        const { confirmarContrasena: _confirmacion, ...resto } = datos
        const usuario = {
            ...resto,
            run: datos.run.trim().toUpperCase(),
            nombre: datos.nombre.trim(),
            apellidos: datos.apellidos.trim(),
            correo: datos.correo.trim().toLowerCase(),
            direccion: datos.direccion.trim(),
            tipoUsuario: esAdmin ? datos.tipoUsuario : 'Cliente',
        }

        // S3-09: onGuardar puede llamar a la API (asíncrona). Si falla:
        //   - 400 → la API envía "campos" y cada error se muestra bajo su input
        //   - 409 u otro → se muestra el mensaje general (por ejemplo "El RUN ya está registrado.")
        setEnviando(true)
        try {
            await onGuardar(usuario)
            setGuardado(true)
        } catch (error) {
            const erroresApi = erroresDeCampos(error)
            setErrores(erroresApi)
            setErrorGeneral(mensajeDeError(error))
            enfocarPrimerError(erroresApi)
        } finally {
            setEnviando(false)
        }
    }

    // ---------- Campos que cambian de lugar según el modo ----------

    const campoRun = (
        <CampoFormulario
            id="run"
            etiqueta="RUN"
            valor={datos.run}
            onChange={actualizarCampo}
            onBlur={salirDelInput}
            error={errores.run}
            placeholder="Ej: 19011022K"
            maxLength={9}
            autoComplete="off"
            disabled={modo === 'editar'}
            requerido={modo !== 'editar'}
            ayuda={modo === 'editar'
                ? 'El RUN identifica al usuario y no se puede modificar.'
                : 'Sin puntos ni guion, con dígito verificador (K o número).'}
        />
    )

    const campoNombre = (
        <CampoFormulario
            id="nombre"
            etiqueta="Nombre"
            valor={datos.nombre}
            onChange={actualizarCampo}
            onBlur={salirDelInput}
            error={errores.nombre}
            placeholder="Tu nombre"
            autoComplete={autocompletar('given-name')}
            maxLength={50}
            requerido
            modificado={fueModificado('nombre')}
        />
    )

    const campoApellidos = (
        <CampoFormulario
            id="apellidos"
            etiqueta="Apellidos"
            valor={datos.apellidos}
            onChange={actualizarCampo}
            onBlur={salirDelInput}
            error={errores.apellidos}
            placeholder="Tus apellidos"
            autoComplete={autocompletar('family-name')}
            maxLength={100}
            requerido
            modificado={fueModificado('apellidos')}
        />
    )

    const campoTipoUsuario = (
        <CampoFormulario
            id="tipoUsuario"
            etiqueta="Rol"
            tipo="select"
            valor={datos.tipoUsuario}
            onChange={actualizarCampo}
            onBlur={salirDelInput}
            error={errores.tipoUsuario}
            modificado={fueModificado('tipoUsuario')}
            requerido
        >
            <option value="">Seleccione un rol</option>
            {TIPOS_USUARIO.map((tipo) => (
                <option key={tipo} value={tipo}>
                    {tipo}
                </option>
            ))}
        </CampoFormulario>
    )

    const campoCorreo = (
        <CampoFormulario
            id="correo"
            etiqueta="Correo electrónico"
            tipo="email"
            valor={datos.correo}
            onChange={actualizarCampo}
            onBlur={salirDelInput}
            error={errores.correo}
            placeholder="tu@email.com"
            autoComplete={autocompletar('email')}
            inputMode="email"
            maxLength={100}
            requerido
            ayuda={`Solo correos ${DOMINIOS_PERMITIDOS.join(', ')}.`}
            modificado={fueModificado('correo')}
        />
    )

    const campoFecha = (
        <CampoFormulario
            id="fechaNacimiento"
            etiqueta="Fecha de nacimiento"
            tipo="date"
            valor={datos.fechaNacimiento}
            onChange={actualizarCampo}
            onBlur={salirDelInput}
            error={errores.fechaNacimiento}
            autoComplete={autocompletar('bday')}
            ayuda="Opcional. No puede ser una fecha futura."
            modificado={fueModificado('fechaNacimiento')}
        />
    )

    const selectorUbicacion = (
        <SelectorRegionComuna
            region={datos.region}
            comuna={datos.comuna}
            onCambiar={cambiarValor}
            onSalir={salirDelCampo}
            autocompletar={!esAdmin}
            errores={errores}
            modificados={{ region: fueModificado('region'), comuna: fueModificado('comuna') }}
        />
    )

    const campoDireccion = (
        <CampoFormulario
            id="direccion"
            etiqueta="Dirección"
            valor={datos.direccion}
            onChange={actualizarCampo}
            onBlur={salirDelInput}
            error={errores.direccion}
            placeholder="Ej: Av. Los Carrera 123"
            autoComplete={autocompletar('street-address')}
            maxLength={300}
            requerido
            ayuda="Calle, número y, si corresponde, departamento."
            modificado={fueModificado('direccion')}
        />
    )

    const camposContrasena = pideContrasena && (
        <section className="fila-formulario">
            <CampoFormulario
                id="contrasena"
                etiqueta="Contraseña"
                tipo="password"
                valor={datos.contrasena}
                onChange={actualizarCampo}
                onBlur={salirDelInput}
                error={errores.contrasena}
                placeholder="Crea una contraseña"
                autoComplete="new-password"
                maxLength={10}
                requerido
                ayuda="Entre 4 y 10 caracteres."
            />
            <CampoFormulario
                id="confirmarContrasena"
                etiqueta="Confirmar contraseña"
                tipo="password"
                valor={datos.confirmarContrasena}
                onChange={actualizarCampo}
                onBlur={salirDelInput}
                error={errores.confirmarContrasena}
                placeholder="Repite tu contraseña"
                autoComplete="new-password"
                maxLength={10}
                requerido
            />
        </section>
    )

    return (
        <form id={idFormulario} className={clase} noValidate onSubmit={enviarFormulario}>
            {esAdmin ? (
                // ADMINISTRADOR: campos agrupados en secciones
                <>
                    <SeccionFormulario icono="🪪" titulo="Cuenta" descripcion="RUN y rol con el que accede al sistema.">
                        <section className="fila-formulario">
                            {campoRun}
                            {campoTipoUsuario}
                        </section>
                    </SeccionFormulario>

                    <SeccionFormulario icono="👤" titulo="Datos personales" descripcion="Nombre, contacto y fecha de nacimiento.">
                        <section className="fila-formulario">
                            {campoNombre}
                            {campoApellidos}
                        </section>
                        <section className="fila-formulario">
                            {campoCorreo}
                            {campoFecha}
                        </section>
                    </SeccionFormulario>

                    <SeccionFormulario icono="📍" titulo="Ubicación" descripcion="Dirección de despacho del usuario.">
                        {selectorUbicacion}
                        {campoDireccion}
                    </SeccionFormulario>

                    {pideContrasena && (
                        <SeccionFormulario icono="🔑" titulo="Acceso" descripcion="Contraseña de 4 a 10 caracteres.">
                            {camposContrasena}
                        </SeccionFormulario>
                    )}
                </>
            ) : (
                // REGISTRO: mismo orden que la Ev1
                <>
                    <section className="fila-formulario">
                        {campoRun}
                        {campoNombre}
                    </section>
                    {campoApellidos}
                    <section className="fila-formulario">
                        {campoCorreo}
                        {campoFecha}
                    </section>
                    {selectorUbicacion}
                    {campoDireccion}
                    {camposContrasena}
                </>
            )}

            {esAdmin ? (
                <>
                    <p className="mensaje-exito mensaje-exito-formulario" role="status">
                        {guardado ? mensajeExito : ''}
                    </p>
                    {errorGeneral && (
                        <p className="mensaje-error" role="alert">
                            {errorGeneral}
                        </p>
                    )}
                    <section className="acciones-formulario-usuario">
                        {/* En editar se informa cuántos cambios hay sin guardar */}
                        {modo === 'editar' && (
                            <span className="estado-cambios">
                                {cambios.length === 0
                                    ? 'Sin cambios pendientes'
                                    : `✏️ ${cambios.length} cambio(s) sin guardar`}
                            </span>
                        )}
                        <button
                            id="boton-cancelar"
                            type="button"
                            className="btn btn-admin btn-secundario"
                            onClick={onCancelar}
                        >
                            Cancelar
                        </button>
                        <button
                            id="boton-guardar"
                            type="submit"
                            className="btn btn-admin btn-principal"
                            disabled={enviando || (modo === 'editar' && cambios.length === 0)}
                        >
                            {enviando ? textoEnviando : textoBoton}
                        </button>
                    </section>
                </>
            ) : (
                <>
                    {errorGeneral && (
                        <p id="error-registro" className="mensaje-error" role="alert">
                            {errorGeneral}
                        </p>
                    )}
                    <button id="boton-registro" type="submit" className="btn btn-principal btn-acceso" disabled={enviando}>
                        {enviando ? textoEnviando : textoBoton}
                    </button>
                    <p id="mensaje-registro" className="mensaje-exito" role="status">
                        {guardado ? mensajeExito : ''}
                    </p>
                </>
            )}
        </form>
    )
}

export default FormularioUsuario