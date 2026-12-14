import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import '../pie.css';

const WSP = 'https://wa.me/59178085139';

// Contenido del pie (en español). Se puede editar libremente.
const COLUMNAS = [
    { titulo: 'Colección', items: [
        { t: 'Polleras de diario', texto: 'Modelos cómodos y duraderos para el día a día, confeccionados a mano en lanilla y telas livianas.' },
        { t: 'Polleras de fiesta', texto: 'Diseños con más vuelo y adornos para entradas folklóricas, aniversarios y grandes celebraciones.' },
        { t: 'Polleras de boda', texto: 'Elegancia paceña en tonos claros y telas nobles, pensada para el día más especial.' },
        { t: 'Terciopelo y tornasol', texto: 'Telas con brillo y caída perfecta que resaltan cada movimiento al bailar.' }
    ] },
    { titulo: 'Telas', items: [
        { t: 'Terciopelo', texto: 'Suave, de caída elegante y colores profundos. Ideal para fiestas y ocasiones especiales.' },
        { t: 'Tornasol', texto: 'Cambia de tono con la luz, dando un efecto brillante y llamativo.' },
        { t: 'Bordada', texto: 'Con detalles bordados que realzan la pollera y le dan un carácter único.' },
        { t: 'Lanilla', texto: 'Tela clásica, resistente y cómoda; perfecta para polleras de uso frecuente.' }
    ] },
    { titulo: 'Tienda', items: [
        { t: 'Ver modelos', ir: '#modelos' },
        { t: 'Cotizar mi pollera', ruta: '/login' },
        { t: 'Mis pedidos', ruta: '/login' },
        { t: 'Nuevos modelos', activo: true, texto: 'Cada temporada sumamos diseños nuevos al catálogo. Inicia sesión para verlos y cotizar a tu medida.' }
    ] },
    { titulo: 'Ayuda', items: [
        { t: 'Cómo tomar medidas', texto: 'Necesitas tu cintura y el largo que deseas para la falda (en centímetros). Si dudas, te guiamos por WhatsApp.' },
        { t: 'Metros y vastas', texto: 'La pollera base lleva 6 metros y 10 vastas. Puedes aumentar los metros o las vastas para más vuelo; la cotización se calcula sola.' },
        { t: 'Tiempos de entrega', texto: 'Cada pollera se confecciona a mano. El tiempo depende de la cantidad de pedidos de la semana y se confirma al enviar tu pedido.' },
        { t: 'Cuidado de tu pollera', texto: 'Lava a mano o en seco, guárdala colgada y evita la exposición prolongada al sol para conservar el color.' },
        { t: 'Preguntas frecuentes', texto: '¿Puedo cambiar el pedido? Sí, mientras esté pendiente. ¿Cómo sé el estado? En "Mis pedidos" al iniciar sesión.' }
    ] },
    { titulo: 'Nuestra casa', items: [
        { t: 'Nuestra historia', ir: '#historia' },
        { t: 'El taller', texto: 'Un taller familiar donde cada encaje, vasta y costura se supervisa personalmente.' },
        { t: 'Tradición paceña', texto: 'Más de 25 años vistiendo la tradición de La Paz con respeto por las costumbres y calidad en cada prenda.' }
    ] },
    { titulo: 'Contactos', items: [
        { t: 'WhatsApp', url: WSP },
        { t: 'Teléfono: +591 78085139', texto: 'Llámanos o escríbenos al +591 78085139 para consultas, medidas y seguimiento de tu pedido.' },
        { t: 'Ubicación: La Paz, Bolivia', texto: 'Estamos en la ciudad de La Paz, Bolivia. Coordina tu visita por WhatsApp.' },
        { t: 'Horarios de atención', texto: 'Atendemos de lunes a sábado. Escríbenos por WhatsApp para confirmar el horario.' }
    ] }
];

const REDES = [
    { n: 'Facebook', aviso: 'Pronto: nuestra página de Facebook', icono: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /> },
    { n: 'Instagram', aviso: 'Pronto: nuestro Instagram', icono: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="0.6" /></> },
    { n: 'TikTok', aviso: 'Pronto: nuestro TikTok', icono: <><path d="M16 3v11a4 4 0 1 1-4-4" /><path d="M16 3c.3 2.2 1.8 3.8 4 4" /></> },
    { n: 'WhatsApp', url: WSP, icono: <><path d="M3 21l1.65-4.9A9 9 0 1 1 8 19.35L3 21z" /><path d="M9 9.5c.5 2.5 3 5 5.5 5.5l1.5-1.5-2-1-1 .8c-.9-.4-1.7-1.2-2.1-2.1l.8-1-1-2L9 9.5z" /></> }
];

export default function Pie({ colorOnda = '#EAE4D8' }) {
    const navigate = useNavigate();
    const raiz = useRef(null);
    const brillo = useRef(null);
    const temporizador = useRef(null);
    const [activo, setActivo] = useState('Nuevos modelos');
    const [modal, setModal] = useState(null);      // { insignia, titulo, texto }
    const [modalVisible, setModalVisible] = useState(false);
    const [aviso, setAviso] = useState('');

    const mostrarAviso = useCallback((texto) => {
        setAviso(texto);
        clearTimeout(temporizador.current);
        temporizador.current = setTimeout(() => setAviso(''), 3200);
    }, []);

    const abrirModal = (datos) => {
        setModal(datos);
        requestAnimationFrame(() => requestAnimationFrame(() => setModalVisible(true)));
    };
    const cerrarModal = useCallback(() => {
        setModalVisible(false);
        setTimeout(() => setModal(null), 250);
    }, []);

    // Resplandor que sigue al cursor
    const mover = (e) => {
        const r = raiz.current.getBoundingClientRect();
        brillo.current.style.left = `${e.clientX - r.left}px`;
        brillo.current.style.top = `${e.clientY - r.top}px`;
    };

    // Aparición escalonada al llegar al pie
    useEffect(() => {
        const els = raiz.current.querySelectorAll('.pf-reveal');
        const obs = new IntersectionObserver((entradas) => {
            entradas.forEach(en => { if (en.isIntersecting) { en.target.classList.add('pf-visible'); obs.unobserve(en.target); } });
        }, { threshold: 0.12 });
        els.forEach(el => obs.observe(el));
        return () => obs.disconnect();
    }, []);

    useEffect(() => {
        const tecla = (e) => { if (e.key === 'Escape') cerrarModal(); };
        window.addEventListener('keydown', tecla);
        return () => window.removeEventListener('keydown', tecla);
    }, [cerrarModal]);

    const alClick = (col, item) => {
        setActivo(item.t);
        if (item.ir) document.querySelector(item.ir)?.scrollIntoView({ behavior: 'smooth' });
        else if (item.ruta) navigate(item.ruta);
        else if (item.url) window.open(item.url, '_blank', 'noopener');
        else abrirModal({ insignia: col, titulo: item.t, texto: item.texto });
    };

    return (
        <>
            <footer
                id="contacto"
                ref={raiz}
                className="pf"
                style={{ '--onda': colorOnda }}
                onMouseMove={mover}
                onMouseEnter={() => { brillo.current.style.opacity = 1; }}
                onMouseLeave={() => { brillo.current.style.opacity = 0; }}
            >
                <div className="pf-brillo" ref={brillo} aria-hidden="true"></div>

                <div className="pf-onda-caja" aria-hidden="true">
                    <svg className="pf-onda" viewBox="0 0 1440 120" preserveAspectRatio="none">
                        <path d="M0,0 L1440,0 L1440,42 C1310,68 1210,16 1075,20 C930,24 855,88 710,84 C575,80 495,46 365,50 C235,54 145,8 0,34 Z" fill="currentColor" fillOpacity="0.35" />
                        <path d="M0,0 L1440,0 L1440,36 C1335,62 1230,12 1095,12 C950,12 870,84 725,84 C590,84 510,44 375,44 C245,44 165,6 55,14 C25,16 10,24 0,32 Z" fill="currentColor" />
                    </svg>
                </div>

                <div className="pf-contenido">
                    <div className="pf-fila pf-reveal">
                        <button className="pf-marca" onClick={() => abrirModal({ insignia: 'Identidad', titulo: 'Pollería La Paz', texto: 'Elegancia paceña en cada vuelta. Polleras confeccionadas a mano con los mejores materiales para resaltar tu belleza en cada ocasión.' })}>
                            <span className="pf-logo">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M9 3h6l1.2 5H7.8L9 3z" />
                                    <path d="M7.8 8C6 12 4.5 16 3.5 21h17c-1-5-2.5-9-4.3-13" />
                                    <path d="M7 15c1.6 1 3.2 1.5 5 1.5s3.4-.5 5-1.5" />
                                </svg>
                            </span>
                            <span className="pf-textos">
                                <span className="pf-nombre">Pollería La Paz</span>
                                <span className="pf-copy">© 2026 Pollería La Paz. Todos los derechos reservados.</span>
                            </span>
                        </button>

                        <div className="pf-redes">
                            {REDES.map(r => (
                                <button key={r.n} className="pf-red" aria-label={r.n} title={r.n}
                                    onClick={() => (r.url ? window.open(r.url, '_blank', 'noopener') : mostrarAviso(r.aviso))}>
                                    <svg viewBox="0 0 24 24">{r.icono}</svg>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="pf-columnas">
                        {COLUMNAS.map((col, i) => (
                            <div className="pf-col pf-reveal" key={col.titulo} style={{ '--d': `${80 + i * 80}ms` }}>
                                <h3>{col.titulo}</h3>
                                <ul>
                                    {col.items.map(item => (
                                        <li key={item.t}>
                                            <button className={`pf-enlace ${activo === item.t ? 'pf-activo' : ''}`} onClick={() => alClick(col.titulo, item)}>{item.t}</button>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>
            </footer>

            {modal && (
                <div className={`pf-modal pf-abierto ${modalVisible ? 'pf-visible' : ''}`} onClick={cerrarModal} role="dialog" aria-modal="true">
                    <div className="pf-modal-caja" onClick={e => e.stopPropagation()}>
                        <div className="pf-modal-cab">
                            <span className="pf-insignia">{modal.insignia}</span>
                            <button className="pf-cerrar" onClick={cerrarModal} aria-label="Cerrar">✕</button>
                        </div>
                        <h4>{modal.titulo}</h4>
                        <p>{modal.texto}</p>
                        <div className="pf-modal-pie">
                            <span>Pollería La Paz</span>
                            <button className="pf-entendido" onClick={cerrarModal}>Entendido</button>
                        </div>
                    </div>
                </div>
            )}

            <div className={`pf-aviso ${aviso ? 'pf-ver' : ''}`} role="status"><div><i></i><span>{aviso}</span></div></div>
        </>
    );
}
