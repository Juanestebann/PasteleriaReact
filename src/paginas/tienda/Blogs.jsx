
import TarjetaNoticia from '../../componentes/moleculas/TarjetaNoticia'
import blogs from '../../datos/blogs'

function Blogs() {
    return (
        <>
            {/* PRESENTACIÓN */}
            <section
                id="blog-presentacion"
                aria-labelledby="titulo-blog"
            >
                <article>
                    <p className="texto-dorado texto-dorado-editorial">
                        Actualidad y gastronomía
                    </p>

                    <h1 id="titulo-blog">Blog y noticias</h1>

                    <p>
                        Descubre noticias, experiencias y contenidos
                        relacionados con la gastronomía, la cocina
                        y las actividades que forman parte de este
                        apasionante mundo.
                    </p>
                </article>
            </section>

            {/* LISTA DE NOTICIAS */}
            <section
                id="lista-noticias"
                aria-label="Noticias de gastronomía"
            >
                {blogs.map((blog) => (
                    <TarjetaNoticia
                        key={blog.id}
                        blog={blog}
                    />
                ))}
            </section>

            {/* C4-02: VIDEO EMBEBIDO */}
            <section
                id="video-pasteleria"
                aria-labelledby="titulo-video"
            >
                <h2 id="titulo-video">
                    El arte de la pastelería
                </h2>

                <p>
                    Aprende nuevas técnicas de decoración y
                    descubre cómo transformar una torta en
                    una creación especial utilizando
                    chantilly y chocolate.
                </p>

                <figure className="video-contenedor">
                    <div className="ratio ratio-16x9">
                        <iframe
                            src="https://www.youtube-nocookie.com/embed/QW9eKbr5Gw4"
                            title="Tutorial de decoración de tortas"
                            loading="lazy"
                            allow="encrypted-media; picture-in-picture; fullscreen"
                            allowFullScreen
                        />
                    </div>

                    <figcaption>
                        Tutorial de decoración de tortas con
                        chantilly y chocolate, del canal
                        El mundo de la pastelería.
                    </figcaption>
                </figure>

                <a
                    href="https://www.youtube.com/watch?v=QW9eKbr5Gw4"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Ver video en YouTube
                </a>
            </section>
        </>
    )
}

export default Blogs
