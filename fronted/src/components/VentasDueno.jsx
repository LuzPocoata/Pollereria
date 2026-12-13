import { useState, useEffect, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import DuenoLayout from './DuenoLayout';
import AccionesDocumento from './AccionesDocumento';
import api, { mensajeError } from '../api';
import { bs, fechaHora, num2 } from '../utils/formato';
import { pdfVentas, nombrePeriodo } from '../utils/documentos';
import { exportarExcel } from '../utils/excel';

const PERIODOS = [['todos', 'Todo'], ['dia', 'Hoy'], ['semana', 'Esta semana'], ['mes', 'Este mes']];

export default function VentasDueno() {
    const [periodo, setPeriodo] = useState('mes');
    const [datos, setDatos] = useState(null);
    const [productos, setProductos] = useState([]);
    const [form, setForm] = useState({ producto_id: '', cantidad: 1, total: '' });
    const [error, setError] = useState('');

    const cargar = useCallback(() => {
        api.get('/ventas', { params: { periodo } })
            .then(res => { setDatos(res.data); setError(''); })
            .catch(err => setError(mensajeError(err, 'No se pudieron cargar las ventas')));
    }, [periodo]);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { cargar(); }, [cargar]);
    useEffect(() => { api.get('/productos/todos').then(res => setProductos(res.data.filter(p => p.estado))).catch(() => {}); }, []);

    const registrarVenta = async (e) => {
        e.preventDefault();
        try {
            await api.post('/ventas/directa', {
                producto_id: parseInt(form.producto_id),
                cantidad: parseInt(form.cantidad) || 1,
                total: form.total === '' ? undefined : parseFloat(form.total)
            });
            setForm({ producto_id: '', cantidad: 1, total: '' });
            cargar();
        } catch (err) {
            alert(mensajeError(err, 'No se pudo registrar la venta'));
        }
    };

    const anular = async (v) => {
        if (!window.confirm(v.estado ? '¿Anular esta venta?' : '¿Restaurar esta venta?')) return;
        try { await api.delete(`/ventas/${v.id}`); cargar(); }
        catch (err) { alert(mensajeError(err)); }
    };

    const r = datos?.resumen;
    const grafico = r ? [
        { tipo: 'A medida', Ventas: r.aMedida.cantidad, Ingresos: r.aMedida.total },
        { tipo: 'Directas', Ventas: r.directas.cantidad, Ingresos: r.directas.total }
    ] : [];

    const filasExcel = () => (datos?.ventas || []).filter(v => v.estado).map(v => [
        fechaHora(v.fecha), v.tipo === 'a_medida' ? 'A medida' : 'Directa', v.descripcion || '', v.cantidad, Number(v.total)
    ]);

    return (
        <DuenoLayout>
            <div className="panel">
                <h2>Ventas</h2>

                <div className="filtros" style={{justifyContent: 'space-between'}}>
                    <div className="filtros" style={{margin: 0}}>
                        {PERIODOS.map(([valor, texto]) => (
                            <button key={valor} className={`chip ${periodo === valor ? 'activo' : ''}`} onClick={() => setPeriodo(valor)}>{texto}</button>
                        ))}
                    </div>
                    {datos && (
                        <AccionesDocumento
                            generarDoc={() => pdfVentas(datos, localStorage.getItem('nombre') || '')}
                            nombreArchivo={`ventas-${periodo}.pdf`}
                            excel={() => exportarExcel(`ventas-${periodo}.xlsx`, 'Ventas', ['Fecha', 'Tipo', 'Descripción', 'Cantidad', 'Total (Bs)'], filasExcel())}
                            deshabilitado={r.cantidad === 0}
                        />
                    )}
                </div>

                {error && <div className="aviso peligro">{error}</div>}

                {r && (
                    <>
                        <div className="tarjetas">
                            <div className="tarjeta-dato verde"><small>Ingresos totales ({nombrePeriodo(periodo).toLowerCase()})</small><strong>{bs(r.ingresosTotales)}</strong></div>
                            <div className="tarjeta-dato"><small>Ventas registradas</small><strong>{r.cantidad}</strong></div>
                            <div className="tarjeta-dato amarillo"><small>Pedidos a medida entregados</small><strong>{r.aMedida.cantidad} · {bs(r.aMedida.total)}</strong></div>
                            <div className="tarjeta-dato rojo"><small>Ventas directas</small><strong>{r.directas.cantidad} · {bs(r.directas.total)}</strong></div>
                        </div>

                        <div className="form-panel">
                            <h3>Comparación: pedidos a medida vs. ventas directas</h3>
                            <div style={{width: '100%', height: 260}}>
                                <ResponsiveContainer>
                                    <BarChart data={grafico}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="tipo" />
                                        <YAxis yAxisId="izq" allowDecimals={false} />
                                        <YAxis yAxisId="der" orientation="right" />
                                        <Tooltip />
                                        <Legend />
                                        <Bar yAxisId="izq" dataKey="Ventas" fill="#0056b3" />
                                        <Bar yAxisId="der" dataKey="Ingresos" fill="#28a745" />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </>
                )}

                <form className="form-panel" onSubmit={registrarVenta}>
                    <h3>Registrar venta directa (en tienda)</h3>
                    <div className="form-grid">
                        <div>
                            <label>Producto *</label>
                            <select value={form.producto_id} onChange={e => setForm({ ...form, producto_id: e.target.value })} required>
                                <option value="">Selecciona...</option>
                                {productos.map(p => <option key={p.id} value={p.id}>{p.nombre} - {bs(p.precio_base)}</option>)}
                            </select>
                        </div>
                        <div><label>Cantidad</label><input type="number" min="1" max="100" value={form.cantidad} onChange={e => setForm({ ...form, cantidad: e.target.value })} /></div>
                        <div><label>Total (Bs) - vacío = precio base × cantidad</label><input type="number" min="0" step="0.01" value={form.total} onChange={e => setForm({ ...form, total: e.target.value })} /></div>
                    </div>
                    <button type="submit" className="btn btn-green" style={{width: 'auto', margin: '15px 0 0', padding: '10px 22px'}}>Registrar venta</button>
                </form>

                <div className="tabla-wrap">
                    <table className="tabla apilada">
                        <thead><tr><th>Fecha</th><th>Tipo</th><th>Descripción</th><th className="num">Cant.</th><th className="num">Total</th><th>Estado</th><th></th></tr></thead>
                        <tbody>
                            {(!datos || datos.ventas.length === 0) && <tr><td colSpan="7" style={{textAlign: 'center', color: '#666'}}>No hay ventas en este periodo.</td></tr>}
                            {datos?.ventas.map(v => (
                                <tr key={v.id} style={{opacity: v.estado ? 1 : 0.45}}>
                                    <td data-label="Fecha">{fechaHora(v.fecha)}</td>
                                    <td data-label="Tipo"><span className="badge" style={{background: v.tipo === 'a_medida' ? '#0056b3' : '#6f42c1'}}>{v.tipo === 'a_medida' ? 'A medida' : 'Directa'}</span></td>
                                    <td data-label="Descripción">{v.descripcion}</td>
                                    <td data-label="Cant." className="num">{v.cantidad}</td>
                                    <td data-label="Total" className="num">{num2(v.total)}</td>
                                    <td data-label="Estado">{v.estado ? 'Vigente' : 'Anulada'}</td>
                                    <td data-label="">{v.tipo === 'directa' && <button onClick={() => anular(v)} className={`btn ${v.estado ? 'btn-red' : 'btn-blue'}`} style={{width: 'auto', margin: 0, padding: '5px 12px'}}>{v.estado ? 'Anular' : 'Restaurar'}</button>}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </DuenoLayout>
    );
}
