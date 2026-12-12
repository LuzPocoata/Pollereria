import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import '../index.css';
import '../inicio.css';

// Tarjeta con ligera inclinación 3D al pasar el mouse
function TarjetaModelo({ img, nombre }) {
    const ref = useRef(null);

    const mover = (e) => {
        const el = ref.current;
        if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-6px)`;
    };
    const salir = () => { if (ref.current) ref.current.style.transform = ''; };

    return (
        <div ref={ref} className="ie-tarjeta" onMouseMove={mover} onMouseLeave={salir}>
            <div className="ie-tarjeta-foto">
                <img src={img} alt={nombre} loading="lazy" />
            </div>
            <h3 className="ie-tarjeta-nombre">{nombre}</h3>
        </div>
    );
}

export default function Inicio() {
    // Aparición suave de las secciones al hacer scroll
    useEffect(() => {
        const els = document.querySelectorAll('.ie-reveal');
        if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('ie-visible')); return; }
        const obs = new IntersectionObserver((entradas) => {
            entradas.forEach(en => { if (en.isIntersecting) { en.target.classList.add('ie-visible'); obs.unobserve(en.target); } });
        }, { threshold: 0.12 });
        els.forEach(e => obs.observe(e));
        return () => obs.disconnect();
    }, []);
    // Galería con tus imágenes locales
    const modelos = [
        { id: 1, img: '/imagenes/pollera1.jpg', nombre: 'Pollera Clásica' },
        { id: 2, img: '/imagenes/terciopelo.jpg', nombre: 'Pollera de Terciopelo' },
        { id: 3, img: '/imagenes/pollera-fiesta.jpg', nombre: 'Pollera de Fiesta' },
        { id: 4, img: '/imagenes/ocasional.jpg', nombre: 'Pollera Ocasional' },
        { id: 5, img: '/imagenes/diario1.jpg', nombre: 'Pollera de Diario' },
        { id: 6, img: '/imagenes/diario2.jpg', nombre: 'Pollera Casual' },
        { id: 7, img: '/imagenes/pollera-boda.jpg', nombre: 'Pollera de Boda' },
        { id: 8, img: '/imagenes/terciopelo2.jpg', nombre: 'Pollera Elegante' },
        { id: 9, img: '/imagenes/pollera1.jpg', nombre: 'Pollera Tradicional' }, // Repetida si no tienes más
    ];

    return (
        <div>
            {/* Menú de Navegación Público */}
            <nav className="navbar">
                <h2>Pollería La Paz</h2>
                <div style={{display: 'flex', gap: '15px', alignItems: 'center'}}>
                    <a href="#inicio" style={{color: 'white', textDecoration: 'none', fontWeight: 'bold'}}>Inicio</a>
                    <a href="#modelos" style={{color: 'white', textDecoration: 'none', fontWeight: 'bold'}}>Modelos</a>
                    <a href="#historia" style={{color: 'white', textDecoration: 'none', fontWeight: 'bold'}}>Historia</a>
                    <Link to="/login" className="btn btn-blue" style={{width:'auto', padding:'8px 20px', textDecoration:'none'}}>Iniciar Sesión</Link>
                </div>
            </nav>

            {/* Sección de Entrada / Hero (Mantén tu imagen de fondo aquí) */}
            <div id="inicio" style={{
                background: 'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url("/imagenes/pollera-fiesta.jpg")', // <-- Cambia esto si quieres otra de fondo
                backgroundSize: 'cover', backgroundPosition: 'center', height: '600px', 
                display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', 
                color: 'white', textAlign: 'center', padding: '20px'
            }}>
                <h1 style={{fontSize: '56px', marginBottom: '20px', textShadow: '2px 2px 4px rgba(0,0,0,0.5)'}}>Elegancia Paceña en Cada Vuelta</h1>
                <p style={{fontSize: '22px', maxWidth: '800px', marginBottom: '40px', textShadow: '1px 1px 3px rgba(0,0,0,0.5)'}}>
                    Descubre la tradición y el arte de nuestras polleras, confeccionadas a mano con los mejores materiales para resaltar tu belleza en cada ocasión.
                </p>
                <a href="#modelos" className="btn btn-green" style={{width:'auto', padding:'15px 40px', fontSize:'18px', textDecoration:'none'}}>Ver Modelos</a>
            </div>

            {/* Galería de Modelos */}
            <section id="modelos" className="ie-seccion ie-modelos">
                <div className="ie-contenedor">
                    <h2 className="ie-titulo ie-reveal">Nuestros Modelos</h2>
                    <p className="ie-subtitulo ie-reveal">
                        Cada pollera se confecciona a mano. Elige tu modelo favorito y cotízalo a tu medida.
                    </p>
                    <div className="ie-grilla ie-reveal">
                        {modelos.map(m => <TarjetaModelo key={m.id} img={m.img} nombre={m.nombre} />)}
                    </div>
                    <p className="ie-nota ie-reveal">
                        Para cotizar y personalizar tu pollera, <Link to="/login">inicia sesión</Link>.
                    </p>
                </div>
            </section>

            {/* Historia de la Dueña */}
            <section id="historia" className="ie-seccion ie-historia">
                <div className="ie-contenedor ie-historia-fila">
                    <div className="ie-retrato ie-reveal">
                        <img src="/imagenes/ocasional.jpg" alt="Dueña de la Pollería" />
                    </div>
                    <div className="ie-reveal">
                        <h2 className="ie-titulo">La Historia de Nuestra Fundadora</h2>
                        <p>
                            Hace más de 25 años, Doña María, una talentosa artesana paceña, comenzó a tejer sueños en cada vuelta de tela. Inspirada por las tradiciones de su abuela y el vibrante colorido de las fiestas de La Paz, decidió fundar <strong>Pollería La Paz</strong>.
                        </p>
                        <p>
                            Lo que empezó como un pequeño taller familiar se ha convertido en un referente de la elegancia y la calidad. Doña María supervisa personalmente cada diseño, asegurándose de que cada encaje, cada vasta y cada centímetro de tela cuente una historia de dedicación y amor por nuestras raíces.
                        </p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="ie-pie">
                <p>© 2026 Pollería La Paz - Todos los derechos reservados.</p>
            </footer>
        </div>
    );
}
