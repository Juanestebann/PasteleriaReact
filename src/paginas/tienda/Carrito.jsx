
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import ItemCarrito from '../../componentes/moleculas/ItemCarrito'
import { productosIniciales } from '../../datos/productos'
import { crearBoleta } from '../../servicios/boletas'
import { leerSesion } from '../../servicios/sesion'
import { mensajeDeError } from '../../servicios/errores'
import { obtenerRol, ROLES } from '../../utils/roles'
import {
    aumentarCantidad,
    disminuirCantidad,
    eliminarProducto,
    calcularSubtotal,
    calcularDescuento,
    calcularTotal,
    validarCupon,
    vaciarCarrito
} from '../../utils/carrito'
import {
    leerCarrito,
    guardarCarrito
} from '../../utils/almacenamiento'

const formatearPrecio = valor =>
    '$' + valor.toLocaleString('es-CL')

function Carrito({ productos = productosIniciales, sesion, onCompraRealizada, checkout = false }) {
    const navegar = useNavigate()
    const ubicacion = useLocation()
    const pagandoRef = useRef(false)
    const [carrito, setCarrito] = useState(leerCarrito)
    const [codigoCupon, setCodigoCupon] = useState(() => validarCupon(ubicacion.state?.cupon || '') ? ubicacion.state.cupon : '')
    const [cuponAplicado, setCuponAplicado] = useState(() => validarCupon(ubicacion.state?.cupon || '') ? ubicacion.state.cupon : '')
    const [boletaConfirmada, setBoletaConfirmada] = useState(null)
    const [errorCompra, setErrorCompra] = useState('')
    const [tipoError, setTipoError] = useState('')
    const [erroresEntrega, setErroresEntrega] = useState({})
    const [pagando, setPagando] = useState(false)
    const [entrega, setEntrega] = useState({ destinatario: '', direccion: '', region: '', comuna: '', telefono: '' })
    const [resultadoPago, setResultadoPago] = useState('APROBADO')

    useEffect(() => {
        guardarCarrito(carrito)
    }, [carrito])

    const productosCarrito = carrito.map(item => {
        const productoActual = productos.find(
            producto => producto.codigo === item.codigo
        )

        return {
            ...item,
            precio: productoActual?.precio ?? item.precio,
            stock: productoActual?.stock ?? 0
        }
    })

    const subtotal = calcularSubtotal(productosCarrito)
    const descuento = calcularDescuento(
        productosCarrito,
        cuponAplicado
    )
    const total = calcularTotal(
        productosCarrito,
        cuponAplicado
    )

    function manejarAumentar(codigo) {
        const producto = productosCarrito.find(
            item => item.codigo === codigo
        )

        if (!producto || producto.cantidad >= producto.stock) {
            return
        }

        setCarrito(actual => aumentarCantidad(actual, codigo))
    }

    function manejarDisminuir(codigo) {
        setCarrito(actual => disminuirCantidad(actual, codigo))
    }

    function manejarEliminar(codigo) {
        setCarrito(actual => eliminarProducto(actual, codigo))
    }

    function manejarVaciar() {
        setCarrito(vaciarCarrito())
        setCuponAplicado('')
        setCodigoCupon('')
    }

    function continuarCompra() {
        navegar('/checkout', { state: { cupon: cuponAplicado } })
    }

    function cambiarEntrega(campo, valor) {
        setEntrega(actual => ({ ...actual, [campo]: valor }))
        setErroresEntrega(actual => ({ ...actual, [campo]: undefined }))
    }

    async function manejarPagar(evento) {
        evento.preventDefault()
        if (pagandoRef.current || carrito.length === 0) return

        // El JWT viaja mediante el interceptor de src/servicios/api.js.
        if (!leerSesion()?.accessToken || !sesion) {
            navegar('/login', { state: { from: { pathname: '/checkout', state: { cupon: cuponAplicado } } } })
            return
        }

        if (obtenerRol(sesion) !== ROLES.CLIENTE) {
            setErrorCompra('Solo una cuenta de cliente puede realizar compras.')
            return
        }

        const datosEntrega = Object.fromEntries(Object.entries(entrega).map(([campo, valor]) => [campo, valor.trim()]))
        const errores = {}
        const limites = { destinatario: 150, direccion: 300, region: 100, comuna: 100, telefono: 12 }
        for (const [campo, valor] of Object.entries(datosEntrega)) {
            if (!valor) errores[campo] = 'Este campo es obligatorio.'
            else if (valor.length > limites[campo]) errores[campo] = `Máximo ${limites[campo]} caracteres.`
        }
        if (datosEntrega.telefono && !/^(?:\+56)?[2-9][0-9]{8}$/.test(datosEntrega.telefono)) {
            errores.telefono = 'Ingrese un teléfono chileno válido, sin espacios.'
        }
        setErroresEntrega(errores)
        if (Object.keys(errores).length) {
            setTipoError('validacion')
            setErrorCompra('Completa todos los datos de entrega correctamente.')
            document.getElementById(`entrega-${Object.keys(errores)[0]}`)?.focus()
            return
        }

        pagandoRef.current = true
        setPagando(true)
        setErrorCompra('')
        setTipoError('')
        setBoletaConfirmada(null)

        try {
            const boleta = await crearBoleta(carrito, cuponAplicado, datosEntrega, resultadoPago)
            if (!boleta || boleta.id == null) {
                throw new Error('El servidor no confirmó la compra. Revisa tus compras antes de reintentar.')
            }

            const carritoVacio = vaciarCarrito()

            guardarCarrito(carritoVacio)
            setCarrito(carritoVacio)
            setCuponAplicado('')
            setCodigoCupon('')
            setEntrega({ destinatario: '', direccion: '', region: '', comuna: '', telefono: '' })
            setResultadoPago('APROBADO')
            setBoletaConfirmada(boleta)
            // La actualización del inventario no debe invalidar una compra ya confirmada.
            try {
                await onCompraRealizada?.()
            } catch {
                // El inventario volverá a solicitarse al recargar la tienda.
            }
        } catch (error) {
            const estado = error?.response?.status
            setTipoError(estado === 422 && error.response.data?.codigo === 'PAGO_RECHAZADO' ? 'rechazo' : estado === 409 ? 'stock' : !error?.response && error?.request ? 'red' : 'general')
            setErrorCompra(mensajeDeError(error))
        } finally {
            pagandoRef.current = false
            setPagando(false)
        }
    }

    function manejarCupon(evento) {
        evento.preventDefault()

        if (validarCupon(codigoCupon)) {
            setCuponAplicado(codigoCupon.trim().toLowerCase())
        } else {
            setCuponAplicado('')
        }
    }

    return (
        <main className="container py-5">
            <h1>{checkout ? 'Finalizar compra' : 'Carrito de compras'}</h1>
            {checkout && !boletaConfirmada && <Link to="/carrito" state={{ cupon: cuponAplicado }}>Volver al carrito</Link>}

            {boletaConfirmada && (
                <section className="card p-4 mt-3" aria-labelledby="titulo-compra-exitosa">
                    <h2 id="titulo-compra-exitosa" className="h4">Compra exitosa</h2>
                    <p className="alert alert-success" role="status">
                        ¡Compra realizada correctamente! Boleta N.º {boletaConfirmada.id}.
                        {' '}Total confirmado: {formatearPrecio(boletaConfirmada.total)}.
                    </p>
                    {Array.isArray(boletaConfirmada.detalle) && (
                        <div className="table-responsive">
                            <table className="table">
                                <caption>Productos de la boleta confirmada</caption>
                                <thead><tr><th scope="col">Producto</th><th scope="col">Cantidad</th><th scope="col">Subtotal</th></tr></thead>
                                <tbody>{boletaConfirmada.detalle.map(linea => <tr key={linea.codigo}><td>{linea.nombre}</td><td>{linea.cantidad}</td><td>{formatearPrecio(linea.subtotal)}</td></tr>)}</tbody>
                            </table>
                        </div>
                    )}
                    <Link className="btn btn-primary" to={`/mis-compras/${boletaConfirmada.id}`}>Ver boleta completa</Link>
                    <Link className="btn btn-outline-secondary mt-2" to="/productos">Seguir comprando</Link>
                </section>
            )}

            {errorCompra && (
                <section className="alert alert-danger mt-3" role="alert">
                    <h2 className="h5">{{ rechazo: 'Pago rechazado', stock: 'Stock insuficiente', red: 'Problema de conexión', validacion: 'Revisa los datos de entrega', general: 'No se pudo confirmar la compra' }[tipoError] || 'No se pudo realizar la compra'}</h2>
                    <p className="mb-0">{errorCompra}</p>
                    {tipoError === 'rechazo' && <p className="mb-0">Tu carrito y datos de entrega se conservan. Puedes cambiar el resultado simulado y volver a pagar.</p>}
                    {tipoError === 'red' && <p className="mb-0">Antes de reintentar, revisa Mis compras para evitar una compra duplicada.</p>}
                </section>
            )}

            {productosCarrito.length === 0 ? (
                <section className="text-center py-5">
                    <p>Tu carrito está vacío.</p>
                    <Link
                        to="/productos"
                        className="btn btn-primary"
                    >
                        Ver productos
                    </Link>
                </section>
            ) : (
                <div className="row g-4 mt-2">
                    <section className="col-12 col-lg-8">
                        {productosCarrito.map(producto => (
                            <ItemCarrito
                                key={producto.codigo}
                                producto={producto}
                                onAumentar={pagando ? undefined : manejarAumentar}
                                onDisminuir={pagando ? undefined : manejarDisminuir}
                                onEliminar={pagando ? undefined : manejarEliminar}
                            />
                        ))}

                        <button
                            type="button"
                            className="btn btn-outline-secondary mt-3"
                            onClick={manejarVaciar}
                            disabled={pagando}
                        >
                            Vaciar carrito
                        </button>
                    </section>

                    <aside className="col-12 col-lg-4">
                        <section className="card p-4">
                            <h2 className="h4">Resumen de compra</h2>

                            <div className="d-flex justify-content-between my-3">
                                <span>Subtotal</span>
                                <strong>
                                    {formatearPrecio(subtotal)}
                                </strong>
                            </div>

                            <form onSubmit={manejarCupon}>
                                <label
                                    htmlFor="codigo-cupon"
                                    className="form-label"
                                >
                                    Código de descuento
                                </label>

                                <input
                                    id="codigo-cupon"
                                    className="form-control"
                                    type="text"
                                    value={codigoCupon}
                                    onChange={evento =>
                                        setCodigoCupon(evento.target.value)
                                    }
                                    placeholder="Ingresa tu cupón"
                                    disabled={pagando}
                                />

                                <button
                                    type="submit"
                                    className="btn btn-primary mt-2"
                                    disabled={pagando}
                                >
                                    Aplicar cupón
                                </button>
                            </form>

                            {cuponAplicado && (
                                <p
                                    className="text-success mt-2"
                                    role="status"
                                >
                                    Cupón aplicado correctamente.
                                </p>
                            )}

                            <div className="d-flex justify-content-between my-3">
                                <span>Descuento</span>
                                <span>
                                    {descuento > 0
                                        ? `-${formatearPrecio(descuento)}`
                                        : formatearPrecio(0)}
                                </span>
                            </div>

                            <hr />

                            <div className="d-flex justify-content-between">
                                <strong>Total</strong>
                                <strong>
                                    {formatearPrecio(total)}
                                </strong>
                            </div>

                            {checkout ? (
                                <form onSubmit={manejarPagar} noValidate>
                                    <fieldset className="mt-3" disabled={pagando}>
                                        <legend className="h5">Datos de entrega</legend>
                                        {[
                                            ['destinatario', 'Destinatario', 'name', 150, 'Nombre de quien recibe el pedido.'],
                                            ['direccion', 'Dirección', 'street-address', 300, 'Calle, número y departamento si corresponde.'],
                                            ['region', 'Región', 'address-level1', 100, 'Región de entrega.'],
                                            ['comuna', 'Comuna', 'address-level2', 100, 'Comuna de entrega.'],
                                            ['telefono', 'Teléfono', 'tel', 12, 'Ejemplo: +56912345678, sin espacios.']
                                        ].map(([campo, etiqueta, autocomplete, maximo, ayuda]) => (
                                            <div className="mt-2" key={campo}>
                                                <label htmlFor={`entrega-${campo}`} className="form-label">{etiqueta}</label>
                                                <input id={`entrega-${campo}`} name={campo}
                                                    className={`form-control${erroresEntrega[campo] ? ' is-invalid' : ''}`}
                                                    type={campo === 'telefono' ? 'tel' : 'text'} autoComplete={autocomplete}
                                                    maxLength={maximo} required value={entrega[campo]}
                                                    aria-invalid={Boolean(erroresEntrega[campo])}
                                                    aria-describedby={`ayuda-${campo}${erroresEntrega[campo] ? ` error-${campo}` : ''}`}
                                                    onChange={evento => cambiarEntrega(campo, evento.target.value)} />
                                                <div id={`ayuda-${campo}`} className="form-text">{ayuda}</div>
                                                {erroresEntrega[campo] && <div id={`error-${campo}`} className="invalid-feedback d-block">{erroresEntrega[campo]}</div>}
                                            </div>
                                        ))}
                                        <label htmlFor="resultado-pago" className="form-label mt-3">Resultado del pago simulado</label>
                                        <select id="resultado-pago" className="form-select" value={resultadoPago}
                                            onChange={evento => setResultadoPago(evento.target.value)}>
                                            <option value="APROBADO">Aprobado</option>
                                            <option value="RECHAZADO">Rechazado</option>
                                        </select>
                                        <p className="form-text">Simulación: no se realiza ningún cobro real.</p>
                                    </fieldset>
                                    <button type="submit" className="btn btn-primary w-100 mt-3" disabled={pagando}>
                                        {pagando ? 'Procesando compra...' : 'PAGAR'}
                                    </button>
                                </form>
                            ) : (
                                <button type="button" className="btn btn-primary w-100 mt-3" onClick={continuarCompra}>
                                    Continuar al pago
                                </button>
                            )}
                        </section>
                    </aside>
                </div>
            )}
        </main>
    )
}

export default Carrito
