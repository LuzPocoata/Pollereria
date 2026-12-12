import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import '../reporte.css';

// Reporte imprimible (A4). Se guarda como PDF con el botón "Imprimir / PDF".
// modo="catalogo": lo ve el cliente | modo="productos": lo ve el dueño
export default function Reporte({ modo }) {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(false);

    const esDueno = modo === 'productos';
    const nombre = localStorage.getItem('nombre') || '';
    const fecha = new Date().toLocaleDateString('es-BO', { day: '2-digit', month: 'long', year: 'numeric' });

    useEffect(() => {
        axios.get(`${API_URL}/productos`)
            .then(res => setProductos(res.data))
            .catch(() => setError(true))
            .finally(() => setCargando(false));
    }, []);

    const titulo = esDueno ? 'Reporte de Productos Habilitados' : 'Catálogo Oficial de Polleras';

    return (
        <div className="reporte-fondo">
            <div className="reporte-barra no-print">
                <button onClick={() => window.print()}>Imprimir / PDF</button>
                <button className="sec" onClick={() => window.close()}>Cerrar</button>
            </div>

            <div className="reporte">
                {/* Portada */}
                <section className="reporte-portada salto">
                    <div className="marca">Pollería La Paz</div>
                    <h1>{titulo}</h1>
                    <div className="tipo">{esDueno ? 'Uso interno del dueño' : 'Elegancia paceña en cada vuelta'}</div>
                    <div className="datos">
                        <div>Fecha de emisión: {fecha}</div>
                        {nombre && <div>{esDueno ? 'Emitido por' : 'Preparado para'}: {nombre}</div>}
                        <div>Total de modelos: {productos.length}</div>
                    </div>
                </section>

                {/* Detalle */}
                <section>
                    <h2>{esDueno ? 'Productos habilitados' : 'Nuestra colección'}</h2>
                    <p>
                        {esDueno
                            ? 'Lista de las polleras que se encuentran habilitadas y visibles para los clientes en el catálogo de la tienda.'
                            : 'Presentamos nuestra exclusiva colección de polleras, confeccionadas a mano con los mejores materiales para resaltar la elegancia paceña.'}
                    </p>

                    {cargando && <p>Cargando productos...</p>}
                    {error && <p>No se pudo cargar la lista de productos. Cierra esta pestaña e inténtalo de nuevo.</p>}

                    {!cargando && !error && (
                        <div className="no-corte">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Nº</th>
                                        <th>Nombre</th>
                                        <th>Tela</th>
                                        <th>Color</th>
                                        <th className="num">Precio (Bs)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {productos.map((p, i) => (
                                        <tr key={p.id}>
                                            <td>{i + 1}</td>
                                            <td>{p.nombre}</td>
                                            <td>{p.tipo_tela}</td>
                                            <td>{p.color_tela}</td>
                                            <td className="num">{Number(p.precio_base).toFixed(2)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    <p className="cierre">
                        {esDueno
                            ? 'Pollería La Paz - Reporte generado desde el panel del dueño.'
                            : 'Gracias por preferirnos. Para más información, contáctenos al +591 71234567.'}
                    </p>
                </section>
            </div>
        </div>
    );
}
