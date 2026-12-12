import { useState, useEffect } from 'react';
import axios from 'axios';
import DuenoLayout from './DuenoLayout';
import { API_URL } from '../config';

export default function PedidosDueno() {
    const [pedidos, setPedidos] = useState([]);
    const token = localStorage.getItem('token');

    const cargarPedidos = () => {
        axios.get(`${API_URL}/cotizaciones/todos-pedidos`, { 
            headers: { Authorization: `Bearer ${token}` } 
        })
        .then(res => setPedidos(res.data))
        .catch(err => console.error(err));
    };

    useEffect(() => { cargarPedidos(); }, [token]);

    const cambiarEstado = async (id, nuevoEstado) => {
        try {
            await axios.patch(`${API_URL}/cotizaciones/${id}/estado`, 
                { estado: nuevoEstado }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            // Recargamos los pedidos para ver el cambio reflejado
            cargarPedidos();
            alert(`Estado actualizado a: ${nuevoEstado.replace('_', ' ').toUpperCase()}`);
        } catch (err) {
            alert('Error al actualizar el estado');
        }
    };

    return (
        <DuenoLayout>
            <div style={{padding: '40px 20px', maxWidth: '1100px', margin: '0 auto'}}>
                <h2 style={{textAlign: 'center', marginBottom: '30px'}}>Pedidos de Clientes</h2>
                
                {pedidos.length === 0 ? (
                    <p style={{textAlign: 'center', color: '#666'}}>Aún no hay pedidos registrados.</p>
                ) : (
                    <div style={{overflowX: 'auto'}}>
                        <table style={{width: '100%', borderCollapse: 'collapse', background: 'white', boxShadow: '0 2px 5px rgba(0,0,0,0.1)'}}>
                            <thead style={{background: '#0056b3', color: 'white'}}>
                                <tr>
                                    <th style={{padding: '12px', border: '1px solid #ddd'}}>ID</th>
                                    <th style={{padding: '12px', border: '1px solid #ddd'}}>Cliente</th>
                                    <th style={{padding: '12px', border: '1px solid #ddd'}}>Detalles</th>
                                    <th style={{padding: '12px', border: '1px solid #ddd'}}>Medidas</th>
                                    <th style={{padding: '12px', border: '1px solid #ddd'}}>Total (Bs)</th>
                                    <th style={{padding: '12px', border: '1px solid #ddd'}}>Estado Actual</th>
                                    <th style={{padding: '12px', border: '1px solid #ddd'}}>Cambiar Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pedidos.map(p => (
                                    <tr key={p.id} style={{borderBottom: '1px solid #eee'}}>
                                        <td style={{padding: '10px', textAlign: 'center'}}>{p.id}</td>
                                        <td style={{padding: '10px', fontWeight: 'bold'}}>{p.clienteNombre} <br/><small>{p.clienteEmail}</small></td>
                                        <td style={{padding: '10px'}}>{p.metros} m | {p.vastas} vastas | {p.cantidad_adornos} adornos</td>
                                        <td style={{padding: '10px'}}>Alto: {p.alto_falda} cm <br/> Cintura: {p.cintura} cm</td>
                                        <td style={{padding: '10px', fontWeight: 'bold', color: '#28a745'}}>{p.total}</td>
                                        
                                        {/* Etiqueta de Estado Actual */}
                                        <td style={{padding: '10px', textAlign: 'center'}}>
                                            <span style={{
                                                background: p.estado === 'pendiente' ? '#ffc107' : p.estado === 'en_confeccion' ? '#17a2b8' : p.estado === 'terminado' ? '#28a745' : '#dc3545', 
                                                color: 'white',
                                                padding: '5px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase'
                                            }}>
                                                {p.estado.replace('_', ' ')}
                                            </span>
                                        </td>

                                        {/* Selector para cambiar estado */}
                                        <td style={{padding: '10px', textAlign: 'center'}}>
                                            <select 
                                                value={p.estado} 
                                                onChange={(e) => cambiarEstado(p.id, e.target.value)}
                                                style={{padding: '5px', borderRadius: '4px', border: '1px solid #ccc'}}
                                            >
                                                <option value="pendiente">Pendiente</option>
                                                <option value="en_confeccion">En Confección</option>
                                                <option value="terminado">Terminado</option>
                                                <option value="cancelado">Cancelado</option>
                                            </select>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </DuenoLayout>
    );
}