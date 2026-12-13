import { useState, useEffect, useCallback } from 'react';
import DuenoLayout from './DuenoLayout';
import api, { mensajeError } from '../api';
import { bs, fechaHora, ESTADOS_PEDIDO } from '../utils/formato';

const PERIODOS = [['todos', 'Todos'], ['dia', 'Hoy'], ['semana', 'Esta semana'], ['mes', 'Este mes']];

export default function PedidosDueno() {
    const [pedidos, setPedidos] = useState([]);
    const [periodo, setPeriodo] = useState('todos');
    const [estado, setEstado] = useState('');
    const [semana, setSemana] = useState(null);
    const [limiteNuevo, setLimiteNuevo] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const cargar = useCallback(async () => {
        try {
            const [lista, resumen] = await Promise.all([
                api.get('/cotizaciones/todos-pedidos', { params: { periodo, estado: estado || undefined } }),
                api.get('/cotizaciones/resumen-semanal')
            ]);
            setPedidos(lista.data);
            setSemana(resumen.data);
            setError('');
        } catch (err) {
            setError(mensajeError(err, 'No se pudieron cargar los pedidos'));
        } finally {
            setCargando(false);
        }
    }, [periodo, estado]);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { cargar(); }, [cargar]);

    const cambiarEstado = async (id, nuevoEstado) => {
        try {
            await api.patch(`/cotizaciones/${id}/estado`, { estado: nuevoEstado });
            cargar();
        } catch (err) {
            alert(mensajeError(err, 'Error al actualizar el estado'));
        }
    };

    const guardarLimite = async (e) => {
        e.preventDefault();
        try {
            await api.put('/cotizaciones/limite-semanal', { limite: parseInt(limiteNuevo) });
            setLimiteNuevo('');
            cargar();
        } catch (err) {
            alert(mensajeError(err, 'No se pudo guardar el límite'));
        }
    };

    const porcentaje = semana ? Math.min(100, Math.round((semana.usados / semana.limite) * 100)) : 0;

    return (
        <DuenoLayout>
            <div className="panel">
                <h2>Pedidos de Clientes</h2>

                {/* Límite semanal */}
                {semana && (
                    <div className="form-panel">
                        {semana.alcanzado ? (
                            <div className="aviso peligro">⚠️ <strong>Límite semanal alcanzado:</strong> {semana.usados} de {semana.limite} pedidos. Los clientes no pueden enviar más pedidos hasta la próxima semana o hasta que subas el límite.</div>
                        ) : semana.restantes <= 3 && (
                            <div className="aviso alerta">Atención: solo quedan <strong>{semana.restantes}</strong> cupos de pedidos esta semana.</div>
                        )}
                        <div style={{display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px', alignItems: 'flex-end'}}>
                            <div style={{flex: '1 1 260px'}}>
                                <strong>Pedidos de la semana: {semana.usados} / {semana.limite}</strong>
                                <div style={{height: '12px', background: '#e9ecef', borderRadius: '6px', overflow: 'hidden', marginTop: '8px'}}>
                                    <div style={{width: `${porcentaje}%`, height: '100%', background: semana.alcanzado ? '#dc3545' : porcentaje >= 80 ? '#ffc107' : '#28a745', transition: 'width .3s'}}></div>
                                </div>
                                <small style={{color: '#666'}}>Los pedidos cancelados no ocupan cupo.</small>
                            </div>
                            <form onSubmit={guardarLimite} style={{display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap'}}>
                                <input type="number" min="1" max="500" required value={limiteNuevo} onChange={e => setLimiteNuevo(e.target.value)} placeholder="Nuevo límite" style={{padding: '9px 12px', border: '1px solid #ccc', borderRadius: '4px', width: '130px'}} />
                                <button type="submit" className="btn btn-blue" style={{width: 'auto', margin: 0, padding: '9px 16px'}}>Cambiar límite</button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Filtros */}
                <div className="filtros">
                    {PERIODOS.map(([valor, texto]) => (
                        <button key={valor} className={`chip ${periodo === valor ? 'activo' : ''}`} onClick={() => setPeriodo(valor)}>{texto}</button>
                    ))}
                    <select value={estado} onChange={e => setEstado(e.target.value)}>
                        <option value="">Todos los estados</option>
                        {Object.entries(ESTADOS_PEDIDO).map(([k, v]) => <option key={k} value={k}>{v.texto}</option>)}
                    </select>
                    <span style={{color: '#666', fontSize: '14px'}}>{pedidos.length} pedido(s)</span>
                </div>

                {error && <div className="aviso peligro">{error}</div>}

                {cargando ? <p>Cargando...</p> : pedidos.length === 0 ? (
                    <p style={{textAlign: 'center', color: '#666'}}>No hay pedidos para este filtro.</p>
                ) : (
                    <div className="tabla-wrap">
                        <table className="tabla apilada">
                            <thead>
                                <tr><th>N°</th><th>Fecha</th><th>Cliente</th><th>Pedido</th><th>Medidas</th><th className="num">Total</th><th>Estado</th><th>Cambiar</th></tr>
                            </thead>
                            <tbody>
                                {pedidos.map(p => {
                                    const e = ESTADOS_PEDIDO[p.estado];
                                    return (
                                        <tr key={p.id}>
                                            <td data-label="N°">{p.id}</td>
                                            <td data-label="Fecha">{fechaHora(p.fecha)}</td>
                                            <td data-label="Cliente"><strong>{p.clienteNombre}</strong><br /><small>{p.clienteCelular || p.clienteEmail}</small></td>
                                            <td data-label="Pedido">{p.productoNombre}<br /><small>{p.metros} m | {p.vastas} vastas | {p.cantidad_adornos} adornos</small></td>
                                            <td data-label="Medidas">Alto {p.alto_falda} cm<br />Cintura {p.cintura} cm</td>
                                            <td data-label="Total" className="num"><strong style={{color: '#28a745'}}>{bs(p.total)}</strong></td>
                                            <td data-label="Estado"><span className="badge" style={{background: e?.color, color: e?.texto_color}}>{e?.texto || p.estado}</span></td>
                                            <td data-label="Cambiar">
                                                <select value={p.estado} onChange={ev => cambiarEstado(p.id, ev.target.value)} style={{padding: '6px', borderRadius: '4px', border: '1px solid #ccc'}}>
                                                    {Object.entries(ESTADOS_PEDIDO).map(([k, v]) => <option key={k} value={k}>{v.texto}</option>)}
                                                </select>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </DuenoLayout>
    );
}
