import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../navbar.css';

/* =====================================================================
   NAVBAR LÍQUIDO (píldora blanca con muesca + puntito que se desliza)
   Se usa en: Inicio (público), ClienteLayout, DuenoLayout, ProgramadorLayout

   Cada item acepta UNA de estas formas de destino:
     { to: '/ruta' }            -> enlace de React Router
     { hash: 'seccion' }       -> scroll suave a un id de la misma página
     { href: 'https://...' }   -> enlace externo (nueva pestaña)
     { onClick: fn }           -> acción (ej. Salir)
   Más: clave, texto, icono (nombre de ICONOS), match[] y exacto (solo con "to")
   ===================================================================== */

const ICONOS = {
    inicio: <path d="M3.5 10.5L12 3.5l8.5 7v9.5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-9.5z" />,
    modelos: <><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></>,
    historia: <><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5z" /><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z" /></>,
    login: <><path d="M14 4h4.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14" /><path d="M4 12h10" /><path d="M10.5 8.5L14 12l-3.5 3.5" /></>,
    salir: <><path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10" /><path d="M10 12h10" /><path d="M16.5 8.5L20 12l-3.5 3.5" /></>,
    catalogo: <><path d="M5 8h14l-1 12H6z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>,
    pedidos: <><rect x="5" y="4.5" width="14" height="16" rx="2" /><path d="M9 4.5V3.5h6v1" /><path d="M9 11h6M9 15h4" /></>,
    contacto: <path d="M5 5h14a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 17H10l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 5 5z" />,
    productos: <><path d="M12 3.5l8 4v9l-8 4-8-4v-9z" /><path d="M4 7.5l8 4 8-4" /><path d="M12 11.5v9" /></>,
    proveedores: <><path d="M3 6.5h10.5v9H3z" /><path d="M13.5 9.5H17l3.5 3.5v2.5h-7z" /><circle cx="7.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>,
    ventas: <><path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z" /><path d="M9 8.5h6M9 12h6" /></>,
    reportes: <><path d="M6.5 3.5h7l4 4v13h-11z" /><path d="M13.5 3.5v4h4" /><path d="M9 13h6M9 16.5h4" /></>,
    estadisticas: <path d="M5 20V11M12 20V5M19 20v-7" />,
    accesos: <><path d="M12 3.5l7 2.5v5.5c0 4.2-2.9 7.6-7 9-4.1-1.4-7-4.8-7-9V6z" /><path d="M9 12l2.2 2.2L15.5 10" /></>,
    panel: <><path d="M8.5 8L4.5 12l4 4" /><path d="M15.5 8l4 4-4 4" /><path d="M13.5 5.5l-3 13" /></>,
    api: <><path d="M14 4h6v6" /><path d="M20 4l-9 9" /><path d="M18 14v4.5A1.5 1.5 0 0 1 16.5 20h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10" /></>
};

function Icono({ nombre, clase }) {
    return (
        <svg className={clase} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {ICONOS[nombre] || ICONOS.inicio}
        </svg>
    );
}

/* ---------- Muesca: dibujo de la píldora y animación de resorte ---------- */

// Recuerda dónde quedó la muesca para que, al cambiar de página (el layout se vuelve a montar),
// el puntito se deslice desde la pestaña anterior en vez de aparecer de golpe.
const memoria = { x: null, tema: null };

function trazarPildora(ancho, alto, cx) {
    const r = alto / 2;
    if (cx == null) {
        return `M ${r} 0 L ${ancho - r} 0 A ${r} ${r} 0 0 1 ${ancho - r} ${alto} L ${r} ${alto} A ${r} ${r} 0 0 1 ${r} 0 Z`;
    }
    const mitad = 34;
    const hondo = 16;
    const izq = cx - mitad;
    const der = cx + mitad;
    return [
        `M ${r} 0`,
        `L ${izq - 10} 0`,
        `C ${izq - 2} 0, ${izq + 4} ${hondo}, ${cx} ${hondo}`,
        `C ${der - 4} ${hondo}, ${der + 2} 0, ${der + 10} 0`,
        `L ${ancho - r} 0`,
        `A ${r} ${r} 0 0 1 ${ancho - r} ${alto}`,
        `L ${r} ${alto}`,
        `A ${r} ${r} 0 0 1 ${r} 0`,
        'Z'
    ].join(' ');
}

function useMuesca({ navRef, pathRef, puntoRef, tabsRef, indice, colapsado }) {
    const estado = useRef({ pos: null, raf: null });

    useLayoutEffect(() => {
        const nav = navRef.current;
        const path = pathRef.current;
        const punto = puntoRef.current;
        if (!nav || !path || !punto) return undefined;
        const e = estado.current;

        const dibujar = (x) => {
            const ancho = nav.offsetWidth;
            const alto = nav.offsetHeight;
            if (!ancho || !alto) return;
            if (x == null) {
                path.setAttribute('d', trazarPildora(ancho, alto, null));
                punto.setAttribute('opacity', '0');
                return;
            }
            const r = alto / 2;
            const cx = Math.max(r + 42, Math.min(ancho - r - 42, x));
            path.setAttribute('d', trazarPildora(ancho, alto, cx));
            punto.setAttribute('cx', cx);
            punto.setAttribute('opacity', '1');
            memoria.x = cx;
            memoria.tema = nav.dataset.tema;
        };

        const centro = () => {
            const btn = tabsRef.current[indice];
            if (colapsado || indice < 0 || !btn) return null;
            const a = nav.getBoundingClientRect();
            const b = btn.getBoundingClientRect();
            return b.left - a.left + b.width / 2;
        };

        const mover = (instante) => {
            if (e.raf) { cancelAnimationFrame(e.raf); e.raf = null; }
            const objetivo = centro();
            if (objetivo == null) { e.pos = null; dibujar(null); return; }
            const sinAnimacion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (instante || e.pos == null || sinAnimacion) { e.pos = objetivo; dibujar(objetivo); return; }

            let vel = 0;
            const rigidez = 0.19;
            const amortigua = 0.72;
            const paso = () => {
                vel = (vel + (objetivo - e.pos) * rigidez) * amortigua;
                e.pos += vel;
                dibujar(e.pos);
                if (Math.abs(objetivo - e.pos) > 0.25 || Math.abs(vel) > 0.25) {
                    e.raf = requestAnimationFrame(paso);
                } else {
                    e.pos = objetivo;
                    dibujar(objetivo);
                    e.raf = null;
                }
            };
            e.raf = requestAnimationFrame(paso);
        };

        // Venimos de otra página con el mismo menú: arrancamos donde quedó la muesca
        if (e.pos == null && memoria.x != null && memoria.tema === nav.dataset.tema && !colapsado && indice >= 0) {
            e.pos = memoria.x;
            dibujar(e.pos);
        }
        mover(false);

        // Si cambia el tamaño de la ventana, recoloca sin animar
        let medida = `${nav.offsetWidth}x${nav.offsetHeight}`;
        const ro = new ResizeObserver(() => {
            const nueva = `${nav.offsetWidth}x${nav.offsetHeight}`;
            if (nueva !== medida) { medida = nueva; mover(true); }
        });
        ro.observe(nav);
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => mover(true));

        return () => {
            ro.disconnect();
            if (e.raf) { cancelAnimationFrame(e.raf); e.raf = null; }
        };
    }, [navRef, pathRef, puntoRef, tabsRef, indice, colapsado]);
}

/* ---------- Utilidades ---------- */

function useMediaQuery(consulta) {
    return useSyncExternalStore(
        (aviso) => {
            const m = window.matchMedia(consulta);
            m.addEventListener('change', aviso);
            return () => m.removeEventListener('change', aviso);
        },
        () => window.matchMedia(consulta).matches,
        () => false
    );
}

function Destino({ item, className, refFn, onNavegar, irAHash, activo, children, ...resto }) {
    const comunes = { className, ref: refFn, 'aria-current': activo ? 'page' : undefined, title: item.texto, ...resto };
    if (item.onClick) {
        return <button type="button" {...comunes} onClick={() => { if (onNavegar) onNavegar(); item.onClick(); }}>{children}</button>;
    }
    if (item.href) {
        return <a {...comunes} href={item.href} target="_blank" rel="noreferrer" onClick={onNavegar}>{children}</a>;
    }
    if (item.hash) {
        return (
            <a {...comunes} href={`#${item.hash}`} onClick={(ev) => { ev.preventDefault(); if (onNavegar) onNavegar(); irAHash(item.hash); }}>
                {children}
            </a>
        );
    }
    return <Link {...comunes} to={item.to} onClick={onNavegar}>{children}</Link>;
}

/* ---------- Componente principal ---------- */

export default function NavbarLiquido({ items, tema = 'rosa', titulo = '', ancho = false }) {
    const { pathname } = useLocation();
    const navRef = useRef(null);
    const pathRef = useRef(null);
    const puntoRef = useRef(null);
    const tabsRef = useRef([]);
    const bloqueoSpy = useRef(0);
    const [abierto, setAbierto] = useState(false);

    // Muchos enlaces (panel del dueño) en pantallas chicas -> botón ☰ con menú desplegable
    const pantallaChica = useMediaQuery('(max-width: 900px)');
    const colapsado = items.length > 5 && pantallaChica;

    // Enlaces con hash (Inicio público): la pestaña activa sigue al scroll
    const hashes = items.filter((i) => i.hash).map((i) => i.hash).join('|');
    const [hashActivo, setHashActivo] = useState(() => {
        const lista = hashes ? hashes.split('|') : [];
        const actual = window.location.hash.replace('#', '');
        return lista.includes(actual) ? actual : lista[0];
    });

    useEffect(() => {
        if (!hashes) return undefined;
        const ids = hashes.split('|');
        const alScroll = () => {
            if (Date.now() < bloqueoSpy.current) return;
            const limite = window.innerHeight * 0.35;
            let actual = ids[0];
            ids.forEach((id) => {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= limite) actual = id;
            });
            setHashActivo(actual);
        };
        window.addEventListener('scroll', alScroll, { passive: true });
        window.addEventListener('resize', alScroll);
        const raf = requestAnimationFrame(alScroll);
        return () => {
            window.removeEventListener('scroll', alScroll);
            window.removeEventListener('resize', alScroll);
            cancelAnimationFrame(raf);
        };
    }, [hashes]);

    const irAHash = (id) => {
        bloqueoSpy.current = Date.now() + 900;
        setHashActivo(id);
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        window.history.replaceState(window.history.state, '', `#${id}`);
    };

    const indice = items.findIndex((it) => {
        if (it.hash) return it.hash === hashActivo;
        if (!it.to) return false;
        return [it.to, ...(it.match || [])].some((base) => (it.exacto ? pathname === base : pathname === base || pathname.startsWith(`${base}/`)));
    });

    useMuesca({ navRef, pathRef, puntoRef, tabsRef, indice, colapsado });

    // Cerrar el menú desplegable al tocar fuera o con Escape
    useEffect(() => {
        if (!abierto) return undefined;
        const fuera = (ev) => { if (navRef.current && !navRef.current.parentElement.contains(ev.target)) setAbierto(false); };
        const tecla = (ev) => { if (ev.key === 'Escape') setAbierto(false); };
        document.addEventListener('pointerdown', fuera);
        document.addEventListener('keydown', tecla);
        return () => {
            document.removeEventListener('pointerdown', fuera);
            document.removeEventListener('keydown', tecla);
        };
    }, [abierto]);

    const cerrar = () => setAbierto(false);

    return (
        <header className={`nv-banda nv-${tema}`}>
            {titulo && !colapsado && <p className="nv-titulo">{titulo}</p>}

            <div className={`nv-envoltura ${ancho ? 'nv-ancho' : ''}`}>
                <nav ref={navRef} data-tema={tema} aria-label="Navegación principal" className={`nv-pill ${colapsado ? 'nv-colapsado' : ''}`}>

                    {/* Capa SVG: píldora blanca con muesca + puntito */}
                    <div className="nv-fondo" aria-hidden="true">
                        <svg className="nv-svg">
                            <path ref={pathRef} d="" fill="#ffffff" />
                            <circle ref={puntoRef} cx="0" cy="6.5" r="6.5" fill="#ffffff" opacity="0" style={{ filter: 'drop-shadow(0 2px 5px rgba(120, 18, 70, 0.18))' }} />
                        </svg>
                    </div>

                    {/* Logo circular: lleva al primer enlace (inicio de cada sección) */}
                    <Destino item={{ ...items[0], texto: 'Vicky Pollerera - Inicio' }} className="nv-logo" onNavegar={cerrar} irAHash={irAHash}>
                        <span className="nv-logo-aro">
                            <span className="nv-logo-orbe">
                                <img src="/imagenes/logo-vicky.jpg" alt="Vicky Pollerera" draggable="false" />
                                <svg className="nv-chispa" viewBox="0 0 26 26" aria-hidden="true">
                                    <path d="M13 1C13.5 7 15 12.5 25 13C15 13.5 13.5 19 13 25C12.5 19 11 13.5 1 13C11 12.5 12.5 7 13 1Z" fill="#d8a93c" />
                                </svg>
                            </span>
                        </span>
                    </Destino>

                    {!colapsado ? (
                        <div className="nv-tabs">
                            {items.map((it, i) => (
                                <Destino
                                    key={it.clave || it.texto}
                                    item={it}
                                    activo={i === indice}
                                    refFn={(el) => { tabsRef.current[i] = el; }}
                                    irAHash={irAHash}
                                    className={`nv-tab ${i === indice ? 'activo' : ''} ${it.clave === 'salir' ? 'nv-salir' : ''}`}
                                >
                                    <span className="nv-icono"><Icono nombre={it.icono} /></span>
                                    <span className="nv-etiqueta">{it.texto}</span>
                                </Destino>
                            ))}
                        </div>
                    ) : (
                        <>
                            <span className="nv-titulo-pill">{titulo}</span>
                            <button type="button" className="nv-hamb" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={abierto} onClick={() => setAbierto((a) => !a)}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
                                    {abierto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4.5 7h15M4.5 12h15M4.5 17h15" />}
                                </svg>
                            </button>
                        </>
                    )}
                </nav>

                {/* Menú desplegable (celular, panel del dueño) */}
                {colapsado && (
                    <div className={`nv-menu ${abierto ? 'abierto' : ''}`}>
                        {items.map((it, i) => (
                            <Destino
                                key={it.clave || it.texto}
                                item={it}
                                activo={i === indice}
                                onNavegar={cerrar}
                                irAHash={irAHash}
                                className={`nv-menu-item ${i === indice ? 'activo' : ''} ${it.clave === 'salir' ? 'nv-salir' : ''}`}
                            >
                                <Icono nombre={it.icono} />
                                <span>{it.texto}</span>
                            </Destino>
                        ))}
                    </div>
                )}
            </div>
        </header>
    );
}
