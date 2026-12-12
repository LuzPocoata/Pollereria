import { useState, useEffect } from 'react';
import axios from 'axios';
import DuenoLayout from './DuenoLayout';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { API_URL } from '../config';

export default function EstadisticasDueno() {
    const [data, setData] = useState({ pedidosPorEstado: [], telasMasCotizadas: [] });
    const token = localStorage.getItem('token');

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#dc3545'];

    useEffect(() => {
        axios.get(`${API_URL}/cotizaciones/estadisticas`, { headers: { Authorization: `Bearer ${token}` } })
            .then(res => {
                console.log("Datos del backend:", res.data);
                setData(res.data);
            })
            .catch(err => console.error("Error al cargar gráficos:", err));
    }, [token]);

    return (
        <DuenoLayout>
            <div style={{padding: '40px 20px', maxWidth: '1000px', margin: '0 auto'}}>
                <h2 style={{textAlign: 'center', marginBottom: '30px'}}>Estadísticas del Negocio</h2>
                
                <div style={{display: 'flex', flexWrap: 'wrap', gap: '30px', justifyContent: 'center'}}>
                    
                    {/* Gráfico 1: Pedidos por Estado */}
                    <div className="card" style={{flex: '1', minWidth: '400px', maxWidth: '450px', margin: 0, background: 'white', padding: '20px'}}>
                        <h3>Estado de los Pedidos</h3>
                        <p style={{fontSize: '13px', color: '#666', marginBottom: '15px'}}>
                            Muestra cuántas cotizaciones están pendientes, en confección, terminadas o canceladas.
                        </p>
                        
                        <div style={{width: '100%', height: 300}}>
                            {data.pedidosPorEstado.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={data.pedidosPorEstado} dataKey="cantidad" nameKey="estado" cx="50%" cy="50%" outerRadius={80} label>
                                            {data.pedidosPorEstado.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            ) : (
                                <p style={{textAlign: 'center', color: '#999', marginTop: '100px'}}>No hay pedidos registrados.</p>
                            )}
                        </div>
                    </div>

                    {/* Gráfico 2: Telas más Cotizadas */}
                    <div className="card" style={{flex: '1', minWidth: '400px', maxWidth: '450px', margin: 0, background: 'white', padding: '20px'}}>
                        <h3>Tipos de Tela más Solicitados</h3>
                        <p style={{fontSize: '13px', color: '#666', marginBottom: '15px'}}>
                            Indica qué telas prefieren los clientes al cotizar.
                        </p>
                        
                        <div style={{width: '100%', height: 300}}>
                            {data.telasMasCotizadas.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={data.telasMasCotizadas}>
                                        <CartesianGrid strokeDasharray="3 3" />
                                        <XAxis dataKey="tela" />
                                        <YAxis />
                                        <Tooltip />
                                        <Bar dataKey="cantidad" fill="#28a745" />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <p style={{textAlign: 'center', color: '#999', marginTop: '100px'}}>No hay datos de telas.</p>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </DuenoLayout>
    );
}