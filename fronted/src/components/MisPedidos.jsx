import { useState, useEffect } from 'react';
import ClienteLayout from './ClienteLayout';
import api, { mensajeError } from '../api';
import { bs, fechaCorta, ESTADOS_PEDIDO } from '../utils/formato';

export default function MisPedidos() {
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);

    const cargarPedidos = () => {
        api.get('/cotizaciones/mis-pedidos')
            .then(res => setPedidos(res.data))
            .catch(err => console.error('Error al cargar pedidos:', err))
            .finally(() => setCargando(false));
    };

    useEffect(() => { cargarPedidos(); }, []);

    const cancelar = async (id) => {
        if (!window.confirm('¿Deseas cancelar este pedido?')) return;
        try {
            await api.patch(`/cotizaciones/${id}/cancelar`);
            cargarPedidos();
        } catch (err) {
            alert(mensajeError(err, 'No se pudo cancelar el pedido'));
        }
    };

    return (
        <ClienteLayout>
            <div style={{padding: '40px 20px', maxWidth: '900px', margin: '0 auto'}}>
                <h2 style={{textAlign: 'center', marginBottom: '10px'}}>Mis Pedidos</h2>
                <p style={{textAlign: 'center', color: '#666', marginTop: 0, marginBottom: '30px'}}>Historial y estado de tus pedidos.</p>

                {cargando ? <p style={{textAlign: 'center'}}>Cargando...</p> : pedidos.length === 0 ? (
                    <div style={{textAlign: 'center', marginTop: '50px'}}>
                        <p style={{color: '#666', fontSize: '18px'}}>No tienes pedidos aún.</p>
                        <p style={{color: '#999'}}>¡Explora el catálogo y cotiza tu primera pollera!</p>
                    </div>
                ) : (
                    <ul className="list-group">
                        {pedidos.map(p => {
                            const e = ESTADOS_PEDIDO[p.estado] || ESTADOS_PEDIDO.pendiente;
                            return (
                                <li key={p.id} style={{padding: '20px', border: '1px solid #eee', borderRadius: '8px', marginBottom: '15px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', background: 'white', display: 'block'}}>
                                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px'}}>
                                        <div>
                                            <strong style={{fontSize: '18px', color: '#0056b3'}}>Pedido #{p.id}</strong>
                                            <span style={{marginLeft: '15px', fontSize: '18px', fontWeight: 'bold'}}>{bs(p.total)}</span>
                                            <br />
                                            <small style={{color: '#333'}}>{p.productoNombre} {p.tipoTela && `(${p.tipoTela})`}</small>
                                            <br />
                                            <small style={{color: '#555'}}>{p.metros} metros | {p.vastas} vastas | {p.cantidad_adornos} adornos | Alto {p.alto_falda} cm | Cintura {p.cintura} cm</small>
                                            <br />
                                            <small style={{color: '#888'}}>Fecha: {fechaCorta(p.fecha)}</small>
                                        </div>
                                        <div style={{display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap'}}>
                                            <span style={{background: e.color, color: e.texto_color, padding: '6px 12px', borderRadius: '4px', fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase'}}>{e.texto}</span>
                                            {p.estado === 'pendiente' && (
                                                <button onClick={() => cancelar(p.id)} className="btn btn-red" style={{width: 'auto', margin: 0, padding: '8px 18px', fontSize: '14px'}}>Cancelar</button>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
        </ClienteLayout>
    );
}
