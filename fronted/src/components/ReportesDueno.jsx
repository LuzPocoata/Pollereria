import { useState, useEffect } from 'react';
import DuenoLayout from './DuenoLayout';
import AccionesDocumento from './AccionesDocumento';
import api, { mensajeError } from '../api';
import { bs, fechaHora } from '../utils/formato';
import { pdfVentas, pdfTelas, pdfProductosHabilitados, nombrePeriodo } from '../utils/documentos';
import { exportarExcel } from '../utils/excel';

const PERIODOS = [['todos', 'Todo'], ['dia', 'Hoy'], ['semana', 'Esta semana'], ['mes', 'Este mes']];

// Reportes del dueño: ventas, telas más solicitadas y productos habilitados (PDF y Excel)
export default function ReportesDueno() {
    const [periodo, setPeriodo] = useState('mes');
    const [ventas, setVentas] = useState(null);
    const [telas, setTelas] = useState(null);
    const [productos, setProductos] = useState([]);
    const [error, setError] = useState('');
    const nombre = localStorage.getItem('nombre') || '';

    useEffect(() => {
        Promise.all([
            api.get('/ventas', { params: { periodo } }),
            api.get('/ventas/telas', { params: { periodo } }),
            api.get('/productos/todos')
        ]).then(([v, t, p]) => {
            setVentas(v.data); setTelas(t.data); setProductos(p.data.filter(x => x.estado)); setError('');
        }).catch(err => setError(mensajeError(err, 'No se pudieron cargar los reportes')));
    }, [periodo]);

    const tarjeta = (titulo, descripcion, cuerpo, acciones) => (
        <div className="form-panel">
            <h3 style={{marginBottom: '4px'}}>{titulo}</h3>
            <p style={{color: '#666', marginTop: 0, fontSize: '14px'}}>{descripcion}</p>
            {cuerpo}
            <div style={{marginTop: '15px'}}>{acciones}</div>
        </div>
    );

    return (
        <DuenoLayout>
            <div className="panel">
                <h2>Reportes</h2>
                <div className="filtros">
                    {PERIODOS.map(([valor, texto]) => (
                        <button key={valor} className={`chip ${periodo === valor ? 'activo' : ''}`} onClick={() => setPeriodo(valor)}>{texto}</button>
                    ))}
                    <span style={{color: '#666', fontSize: '14px'}}>Periodo: {nombrePeriodo(periodo)}</span>
                </div>
                {error && <div className="aviso peligro">{error}</div>}

                {ventas && tarjeta(
                    'Reporte de ventas',
                    'Ventas confirmadas y entregadas del periodo, con ingresos totales y comparación a medida / directa.',
                    <p style={{margin: 0}}><strong>{ventas.resumen.cantidad}</strong> ventas · Ingresos <strong style={{color: '#28a745'}}>{bs(ventas.resumen.ingresosTotales)}</strong> · A medida {bs(ventas.resumen.aMedida.total)} · Directas {bs(ventas.resumen.directas.total)}</p>,
                    <AccionesDocumento
                        generarDoc={() => pdfVentas(ventas, nombre)}
                        nombreArchivo={`reporte-ventas-${periodo}.pdf`}
                        deshabilitado={ventas.resumen.cantidad === 0}
                        excel={() => exportarExcel(`reporte-ventas-${periodo}.xlsx`, 'Ventas', ['Fecha', 'Tipo', 'Descripción', 'Cantidad', 'Total (Bs)'],
                            ventas.ventas.filter(v => v.estado).map(v => [fechaHora(v.fecha), v.tipo === 'a_medida' ? 'A medida' : 'Directa', v.descripcion || '', v.cantidad, Number(v.total)]))}
                    />
                )}

                {telas && tarjeta(
                    'Telas más solicitadas',
                    'Tipos de tela que más piden las clientas (no incluye pedidos cancelados).',
                    telas.telas.length === 0 ? <p style={{margin: 0, color: '#666'}}>Sin pedidos en este periodo.</p> : (
                        <ol style={{margin: 0, paddingLeft: '20px'}}>
                            {telas.telas.slice(0, 5).map(t => <li key={t.tela}>{t.tela}: <strong>{t.pedidos}</strong> pedido(s), {t.metros} m</li>)}
                        </ol>
                    ),
                    <AccionesDocumento
                        generarDoc={() => pdfTelas(telas, nombre)}
                        nombreArchivo={`telas-mas-solicitadas-${periodo}.pdf`}
                        deshabilitado={telas.telas.length === 0}
                        excel={() => exportarExcel(`telas-mas-solicitadas-${periodo}.xlsx`, 'Telas', ['Tipo de tela', 'Pedidos', 'Metros pedidos'], telas.telas.map(t => [t.tela, t.pedidos, t.metros]))}
                    />
                )}

                {tarjeta(
                    'Productos habilitados',
                    'Catálogo vigente con precios base, por metro y por vasta.',
                    <p style={{margin: 0}}><strong>{productos.length}</strong> producto(s) habilitado(s).</p>,
                    <AccionesDocumento
                        generarDoc={() => pdfProductosHabilitados(productos, nombre)}
                        nombreArchivo="productos-habilitados.pdf"
                        deshabilitado={productos.length === 0}
                        excel={() => exportarExcel('productos-habilitados.xlsx', 'Productos', ['Nombre', 'Tela', 'Color', 'Precio base', 'Precio metro', 'Precio vasta'],
                            productos.map(p => [p.nombre, p.tipo_tela, p.color_tela, Number(p.precio_base), Number(p.precio_metro), Number(p.precio_vasta)]))}
                    />
                )}
            </div>
        </DuenoLayout>
    );
}
