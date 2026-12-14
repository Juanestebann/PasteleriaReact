import { puedeUsarCarrito } from '../../utils/roles'

import { Link } from 'react-router'
import { useState } from 'react'
import { agregarProducto } from '../../utils/carrito'
import { leerCarrito, guardarCarrito } from '../../utils/almacenamiento'

import TarjetaProducto from '../../componentes/moleculas/TarjetaProducto'
import TarjetaBlogInicio from '../../componentes/moleculas/TarjetaBlogInicio'
import blogs from '../../datos/blogs'
import { leerProductos } from '../../utils/productos'

function Inicio({ productos, sesion = null }) {
    const productosDestacados = (productos ?? leerProductos()).slice(0, 8)
    const [mensajeCarrito, setMensajeCarrito] = useState('')

    function manejarAgregar(producto) {
        if (!puedeUsarCarrito(sesion)) return
        const carritoActual = leerCarrito()
        const carritoNuevo = agregarProducto(carritoActual, producto, 1)

        if (carritoNuevo === carritoActual) {
            setMensajeCarrito(`No se pudo añadir ${producto.nombre}: se alcanzó el stock disponible.`)
            return
        }

        if (guardarCarrito(carritoNuevo)) {
            setMensajeCarrito(`${producto.nombre} añadido al carrito.`)
        } else {
            setMensajeCarrito('No se pudo guardar el carrito. Inténtalo de nuevo.')
        }
    }

    return (
        <>
            {/* SECCIÓN PRINCIPAL */}
            <section id="principal" aria-labelledby="titulo-principal">
                <header id="principal-texto">
                    <p className="texto-dorado">
                        Café, momentos y dulzura
                    </p>

                    <h1 id="titulo-principal">
                        Disfruta lo mejor de nuestra pastelería
                    </h1>

                    <p>
                        Donde la tradición se transforma en
                        momentos dulces e inolvidables.
                    </p>

                    <div id="botones-principal">
                        <Link className="boton-dorado" to="/productos">
                            Ver carta
                        </Link>
                    </div>
                </header>
            </section>

            {/* BENEFICIOS */}
            <section id="beneficios" aria-label="Nuestros beneficios">

                <article className="beneficio">
                    <h2>🎂 Repostería artesanal</h2>
                    <p>
                        Hecha cada día con ingredientes naturales.
                    </p>
                </article>

                <article className="beneficio">
                    <h2>📦 Pide por WhatsApp</h2>
                    <p>
                        Haz tu pedido fácil y rápido desde tu celular.
                    </p>
                </article>

                <article className="beneficio">
                    <h2>📍 Visítanos</h2>
                    <p>
                        Contamos con varias sucursales para ti.
                    </p>
                </article>

            </section>

            {/* CATÁLOGO */}
            <section id="catalogo" aria-labelledby="titulo-catalogo">

                <h2 id="titulo-catalogo">
                    Explora nuestra carta
                </h2>

                {/* C4-03: Productos destacados con Bootstrap */}
                <div
                    id="productos"
                    className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-3"
                >
                    {productosDestacados.map((producto) => (
                        <div
                            key={producto.codigo}
                            className="col d-flex"
                        >
                            <TarjetaProducto
                                producto={producto}
                                variante="catalogo"
                                onAgregar={puedeUsarCarrito(sesion) ? manejarAgregar : undefined}
                            />
                        </div>
                    ))}
                </div>

                {mensajeCarrito && (
                    <p role="status">{mensajeCarrito}</p>
                )}

                <div id="ver-todos-productos">
                    <Link
                        className="boton-dorado boton-ver-todos"
                        to="/productos"
                    >
                        Ver todos los productos
                    </Link>
                </div>

            </section>

            {/* NOVEDADES Y PROMOCIONES */}
            <section
                id="novedades"
                aria-label="Novedades y promociones"
            >

                {/* PROMOCIÓN */}
                <article id="promocion">

                    <h3>Promoción destacada</h3>

                    <h2>50 Aniversario</h2>

                    <p>
                        Regístrate con el código{' '}
                        <strong>FELICES50</strong>
                        {' '}y recibe beneficios especiales.
                    </p>

                    <Link
                        className="boton-dorado"
                        to="/registro"
                    >
                        Registrarme
                    </Link>

                </article>

                {/* BLOGS */}
                <section
                    id="blogs-home"
                    aria-label="Últimos artículos del blog"
                >
                    {blogs.map((blog) => (
                        <TarjetaBlogInicio
                            key={blog.id}
                            blog={blog}
                        />
                    ))}
                </section>

            </section>
        </>
    )
}

export default Inicio
