// Molécula: los dos selects dependientes de región y comuna.
// Antes cargarRegiones() y cargarComunas() estaban copiadas en 3 archivos JS.
// Ahora la lista viene de datos/ubicaciones.js y este componente se reutiliza
// en el registro y en el administrador de usuarios.
// S4-04: valida al salir de cada select (onSalir), marca ambos como obligatorios
// y acepta el autocompletado del navegador (address-level1 / address-level2).
import CampoFormulario from '../atomos/CampoFormulario'
import { regiones, obtenerComunas } from '../../datos/ubicaciones'

function SelectorRegionComuna({
    region,
    comuna,
    onCambiar,
    onSalir,
    errores = {},
    modificados = {},
    autocompletar = true,
}) {
    // Las comunas se calculan a partir de la región elegida
    const comunas = obtenerComunas(region)

    function cambiarRegion(evento) {
        onCambiar('region', evento.target.value)
        // Al cambiar de región, la comuna anterior ya no sirve
        onCambiar('comuna', '')
    }

    return (
        <section className="fila-formulario">
            <CampoFormulario
                id="region"
                etiqueta="Región"
                tipo="select"
                valor={region}
                onChange={cambiarRegion}
                onBlur={onSalir ? () => onSalir('region') : undefined}
                error={errores.region}
                modificado={modificados.region}
                autoComplete={autocompletar ? 'address-level1' : 'off'}
                requerido
            >
                <option value="">Seleccione una región</option>
                {regiones.map((r) => (
                    <option key={r.nombre} value={r.nombre}>
                        {r.nombre}
                    </option>
                ))}
            </CampoFormulario>

            <CampoFormulario
                id="comuna"
                etiqueta="Comuna"
                tipo="select"
                valor={comuna}
                onChange={(evento) => onCambiar('comuna', evento.target.value)}
                onBlur={onSalir ? () => onSalir('comuna') : undefined}
                error={errores.comuna}
                modificado={modificados.comuna}
                autoComplete={autocompletar ? 'address-level2' : 'off'}
                disabled={!region}
                ayuda={region ? '' : 'Primero elija una región.'}
                requerido
            >
                <option value="">Seleccione una comuna</option>
                {comunas.map((c) => (
                    <option key={c} value={c}>
                        {c}
                    </option>
                ))}
            </CampoFormulario>
        </section>
    )
}

export default SelectorRegionComuna