/** Datos históricos de entrega: solo se muestran si la API los devuelve. */
export default function DatosEntregaBoleta({ entrega }) {
    if (!entrega) return null
    const campos = [
        ['Destinatario', entrega.destinatario],
        ['Dirección', entrega.direccion],
        ['Región', entrega.region],
        ['Comuna', entrega.comuna],
        ['Teléfono', entrega.telefono],
    ].filter(([, valor]) => typeof valor === 'string' && valor.trim())
    if (!campos.length) return null
    return (
        <section aria-label="Datos de entrega">
            <h3>Datos de entrega</h3>
            <dl>
                {campos.map(([nombre, valor]) => (
                    <div key={nombre}><dt>{nombre}</dt><dd>{valor}</dd></div>
                ))}
            </dl>
        </section>
    )
}
