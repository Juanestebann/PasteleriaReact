// Átomo: un campo de formulario con su etiqueta, su ayuda y su mensaje de error.
// Reemplaza el bloque que se repetía en todos los formularios HTML:
//   <section class="campo-formulario"> <label> <input> <p class="mensaje-error"> </section>
//
// Si tipo es "select", las opciones se pasan como children.
// S4-04: también acepta tipo "textarea", valida al salir del campo (onBlur),
// enlaza la ayuda con aria-describedby y marca los obligatorios con aria-required.
function CampoFormulario({
    id,
    etiqueta,
    tipo = 'text',
    valor,
    onChange,
    onBlur,
    error = '',
    placeholder,
    autoComplete,
    maxLength,
    inputMode,
    disabled = false,
    requerido = false,
    modificado = false,
    ayuda = '',
    filas = 4,
    children,
}) {
    const idError = `error-${id}`
    const idAyuda = `ayuda-${id}`

    // El lector de pantalla lee la ayuda y, si hay, el error del campo
    const descripciones = [ayuda ? idAyuda : null, error ? idError : null].filter(Boolean).join(' ')

    // Propiedades comunes para input, select y textarea
    const propiedades = {
        id,
        name: id,
        value: valor,
        onChange,
        onBlur,
        disabled,
        autoComplete,
        'aria-invalid': Boolean(error),
        'aria-required': requerido || undefined,
        'aria-describedby': descripciones || undefined,
    }

    let control
    if (tipo === 'select') {
        control = <select {...propiedades}>{children}</select>
    } else if (tipo === 'textarea') {
        control = <textarea {...propiedades} placeholder={placeholder} maxLength={maxLength} rows={filas} />
    } else {
        control = (
            <input
                {...propiedades}
                type={tipo}
                placeholder={placeholder}
                maxLength={maxLength}
                inputMode={inputMode}
            />
        )
    }

    return (
        <section className={modificado ? 'campo-formulario campo-modificado' : 'campo-formulario'}>
            {/* En editar, si el valor cambió se muestra la etiqueta "Modificado" al lado */}
            {modificado ? (
                <div className="campo-cabecera">
                    <label htmlFor={id}>{etiqueta}</label>
                    <span className="etiqueta-modificado">Modificado</span>
                </div>
            ) : (
                <label htmlFor={id}>{etiqueta}</label>
            )}

            {control}

            {ayuda && (
                <small className="ayuda-campo" id={idAyuda}>
                    {ayuda}
                </small>
            )}

            {/* role="alert" hace que el lector de pantalla anuncie el error */}
            <p className="mensaje-error" id={idError} role={error ? 'alert' : undefined}>
                {error}
            </p>
        </section>
    )
}

export default CampoFormulario