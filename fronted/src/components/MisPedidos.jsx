import { useState, useEffect } from 'react';
import axios from 'axios';
import ClienteLayout from './ClienteLayout';
import { API_URL } from '../config';

export default function MisPedidos() {
    const [pedidos, setPedidos] = useState([]);
    const token = localStorage.getItem('token');

    const cargarPedidos = () => {
        axios.get(`${API_URL}/cotizaciones/mis-pedidos`, { 
            headers: { Authorization: `Bearer ${token}` } 
        })
        .then(res => setPedidos(res.data))
        .catch(err => console.error("Error al cargar pedidos:", err));
    };

    useEffect(() => { cargarPedidos(); }, []);

    // Función para que el cliente confirme el pedido (solo si está pendiente)
    const confirmarPedido = async (id) => {
        if (!window.confirm('¿Deseas confirmar este pedido? La dueña se contactará contigo para concretar la venta.')) return;
        
        try {
            await axios.patch(`${API_URL}/cotizaciones/${id}/confirmar`, {}, { 
                headers: { Authorization: `Bearer ${token}` } 
            });
            
            alert('¡Pedido confirmado! La dueña se contactará contigo para concretar la venta y el pago.');
            cargarPedidos(); 
        } catch (err) {
            alert('Error al confirmar el pedido');
        }
    };

    // Colores de estado para el cliente
    const colorEstado = (estado) => {
        if (estado === 'pendiente') return '#ffc107';
        if (estado === 'completado') return '#28a745';
        if (estado === 'en_confeccion') return '#17a2b8';
        if (estado === 'terminado') return '#28a745';
        if (estado === 'cancelado') return '#dc3545';
        return '#999';
    };

    return (
        <ClienteLayout>
            <div style={{padding: '40px 20px', maxWidth: '900px', margin: '0 auto'}}>
                <h2 style={{textAlign: 'center', marginBottom: '30px'}}>Mis Pedidos / Cotizaciones</h2>
                
                {pedidos.length === 0 ? (
                    <div style={{textAlign: 'center', marginTop: '50px'}}>
                        <p style={{color: '#666', fontSize: '18px'}}>No tienes pedidos aún.</p>
                        <p style={{color: '#999'}}>¡Explora el catálogo y cotiza tu primera pollera!</p>
                    </div>
                ) : (
                    <ul className="list-group">
                        {pedidos.map(p => (
                            <li key={p.id} style={{ 
                                padding: '20px', 
                                border: '1px solid #eee', 
                                borderRadius: '8px', 
                                marginBottom: '15px',
                                boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                                background: 'white'
                            }}>
                                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', flexWrap: 'wrap', gap: '15px'}}>
                                    <div>
                                        <strong style={{fontSize: '18px', color: '#0056b3'}}>Pedido #{p.id}</strong> 
                                        <span style={{marginLeft: '15px', fontSize: '18px', fontWeight: 'bold'}}>Total: Bs {p.total}</span>
                                        <br/>
                                        <small style={{color: '#555'}}>
                                            <strong>Detalles:</strong> {p.metros} metros | {p.vastas} vastas | {p.cantidad_adornos} adornos
                                        </small>
                                        <br/>
                                        <small style={{color: '#888'}}>
                                            Fecha: {new Date(p.fecha).toLocaleDateString()}
                                        </small>
                                    </div>
                                    
                                    <div style={{display: 'flex', alignItems: 'center', gap: '20px'}}>
                                        {/* Etiqueta de Estado */}
                                        <span style={{
                                            background: colorEstado(p.estado), 
                                            color: p.estado === 'pendiente' ? '#333' : 'white',
                                            padding: '6px 12px', 
                                            borderRadius: '4px', 
                                            fontSize: '13px', 
                                            fontWeight: 'bold',
                                            textTransform: 'uppercase'
                                        }}>
                                            {p.estado.replace('_', ' ')}
                                        </span>
                                        
                                        {/* Botón de Confirmar (solo si está pendiente) */}
                                        {p.estado === 'pendiente' && (
                                            <button 
                                                onClick={() => confirmarPedido(p.id)} 
                                                className="btn btn-green" 
                                                style={{width: 'auto', margin: 0, padding: '8px 20px', fontSize: '14px'}}
                                            >
                                                Confirmar Pedido
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </ClienteLayout>
    );
}