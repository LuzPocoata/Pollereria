import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import '../reporte.css';

// Reporte imprimible (A4) de Pollería La Paz. Se guarda como PDF con "Imprimir / PDF".
// modo="catalogo": lo ve el cliente | modo="productos": lo ve el dueño
export default function Reporte({ modo }) {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(false);
    const [busqueda, setBusqueda] = useState('');

    const esDueno = modo === 'productos';
    const nombre = localStorage.getItem('nombre') || '';
    const fecha = new Date().toLocaleDateString('es-BO', { day: '2-digit', month: 'long', year: 'numeric' });

    useEffect(() => {
        axios.get(`${API_URL}/productos`)
            .then(res => setProductos(res.data))
            .catch(() => setError(true))
            .finally(() => setCargando(false));
    }, []);

    const filtrados = productos.filter(p =>
        `${p.nombre} ${p.tipo_tela} ${p.color_tela}`.toLowerCase().includes(busqueda.toLowerCase())
    );

    const titulo = esDueno ? 'Reporte de Productos Habilitados' : 'Catálogo Oficial de Polleras';
    const bs = (n) => Number(n).toFixed(2);

    return (
        <div className="reporte-fondo">
            {/* Botón (no se imprime) */}
            <div className="reporte-barra no-print">
                <button onClick={() => window.print()} className="btn btn-green">
                    <span>Imprimir / PDF</span>
                </button>
                <button onClick={() => window.close()} className="btn btn-gray">
                    <span>Cerrar</span>
                </button>
            </div>

            {/* Hoja 1: portada */}
            <section className="print-page portada">
                <div style={{ width: '100%' }}>
                    <div className="franja"></div>
                    <div className="franja franja-verde"></div>
                </div>
                <p className="marca" style={{ textAlign: 'center' }}>POLLERÍA LA PAZ</p>
                <h1>{titulo}</h1>
                <p className="lema" style={{ textAlign: 'center' }}>
                    {esDueno ? 'Uso interno del dueño' : 'Elegancia paceña en cada vuelta'}
                </p>
                <div className="datos card-box">
                    <div>Fecha de emisión: {fecha}</div>
                    {nombre && <div>{esDueno ? 'Emitido por' : 'Preparado para'}: {nombre}</div>}
                    <div>Total de modelos: {productos.length}</div>
                </div>
            </section>

            {/* Hoja 2: detalle */}
            <section className="print-page">
                <h2>{esDueno ? 'Productos habilitados' : 'Nuestra colección'}</h2>
                <p>
                    {esDueno
                        ? 'Lista de las polleras que están habilitadas y visibles para los clientes en el catálogo de la tienda, con sus precios base, por metro y por vasta.'
                        : 'Presentamos nuestra exclusiva colección de polleras, confeccionadas a mano con los mejores materiales para resaltar la elegancia paceña.'}
                </p>

                {/* Buscador en pantalla (no se imprime) */}
                <div className="tb">
                    <input
                        type="text"
                        placeholder="Filtrar por nombre, tela o color"
                        value={busqueda}
                        onChange={e => setBusqueda(e.target.value)}
                    />
                    <span>Se imprimen {filtrados.length} de {productos.length} modelos</span>
                </div>

                {cargando && <p className="vacio">Cargando productos...</p>}
                {error && <p className="vacio">No se pudo cargar la lista de productos. Cierra esta pestaña e inténtalo de nuevo.</p>}
                {!cargando && !error && filtrados.length === 0 && <p className="vacio">No hay productos para mostrar.</p>}

                {!cargando && !error && filtrados.length > 0 && (esDueno ? (
                    <div className="card-box tabla-wrap">
                        <table className="reporte-tabla">
                            <thead>
                                <tr>
                                    <th>Nº</th>
                                    <th>Nombre</th>
                                    <th>Tela</th>
                                    <th>Color</th>
                                    <th className="num">Base (Bs)</th>
                                    <th className="num">Metro (Bs)</th>
                                    <th className="num">Vasta (Bs)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtrados.map((p, i) => (
                                    <tr key={p.id}>
                                        <td>{i + 1}</td>
                                        <td>{p.nombre}</td>
                                        <td>{p.tipo_tela}</td>
                                        <td>{p.color_tela}</td>
                                        <td className="num">{bs(p.precio_base)}</td>
                                        <td className="num">{bs(p.precio_metro)}</td>
                                        <td className="num">{bs(p.precio_vasta)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="rejilla">
                        {filtrados.map(p => (
                            <article key={p.id} className="ficha card-box">
                                <img src={p.imagen_url} alt={p.nombre} />
                                <div>
                                    <h3>{p.nombre}</h3>
                                    <p>Tela: {p.tipo_tela}</p>
                                    <p>Color: {p.color_tela}</p>
                                    <p className="precio">Bs {bs(p.precio_base)}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                ))}

                {/* Solo se muestra al imprimir */}
                <div data-p className="pie-impresion">
                    {esDueno
                        ? `Pollería La Paz - Reporte generado el ${fecha} desde el panel del dueño.`
                        : `Gracias por preferirnos. Para más información, contáctenos al +591 71234567. Documento emitido el ${fecha}.`}
                </div>
            </section>
        </div>
    );
}
