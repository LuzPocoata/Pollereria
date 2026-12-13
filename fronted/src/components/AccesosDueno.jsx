import { useState, useEffect, useCallback } from 'react';
import DuenoLayout from './DuenoLayout';
import api, { mensajeError } from '../api';
import { fechaHora } from '../utils/formato';

// Req. 13: log de acceso (usuario, IP, evento, navegador, fecha y hora). Solo Dueño.
export default function AccesosDueno() {
    const [logs, setLogs] = useState([]);
    const [evento, setEvento] = useState('');
    const [buscar, setBuscar] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    const cargar = useCallback(async () => {
        try {
            const res = await api.get('/usuarios/logs', { params: { evento: evento || undefined, buscar: buscar || undefined } });
            setLogs(res.data);
            setError('');
        } catch (err) {
            setError(mensajeError(err, 'No se pudo cargar el log de acceso'));
        } finally {
            setCargando(false);
        }
    }, [evento, buscar]);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { cargar(); }, [cargar]);

    return (
        <DuenoLayout>
            <div className="panel">
                <h2>Log de Acceso</h2>
                <p style={{textAlign: 'center', color: '#666', marginTop: '-10px'}}>Registro de ingresos y salidas al sistema (los 200 más recientes).</p>

                <div className="filtros">
                    <select value={evento} onChange={e => setEvento(e.target.value)}>
                        <option value="">Ingresos y salidas</option>
                        <option value="ingreso">Solo ingresos</option>
                        <option value="salida">Solo salidas</option>
                    </select>
                    <input type="text" placeholder="Buscar por usuario, IP o navegador" value={buscar} onChange={e => setBuscar(e.target.value)} style={{minWidth: '240px'}} />
                    <button className="btn btn-gray" style={{width: 'auto', margin: 0, padding: '9px 16px'}} onClick={cargar}>🔄 Actualizar</button>
                </div>

                {error && <div className="aviso peligro">{error}</div>}

                {cargando ? <p>Cargando...</p> : logs.length === 0 ? (
                    <p style={{textAlign: 'center', color: '#666'}}>No hay registros de acceso.</p>
                ) : (
                    <div className="tabla-wrap">
                        <table className="tabla apilada">
                            <thead>
                                <tr><th>Usuario</th><th>IP</th><th>Evento</th><th>Navegador</th><th>Fecha y hora</th></tr>
                            </thead>
                            <tbody>
                                {logs.map(l => (
                                    <tr key={l.id}>
                                        <td data-label="Usuario">{l.usuario}{l.rol && <small style={{color: '#888'}}> ({l.rol})</small>}</td>
                                        <td data-label="IP">{l.ip}</td>
                                        <td data-label="Evento"><span className="badge" style={{background: l.evento === 'ingreso' ? '#28a745' : '#6c757d'}}>{l.evento}</span></td>
                                        <td data-label="Navegador">{l.navegador} <small style={{color: '#888'}}>· {l.dispositivo}</small></td>
                                        <td data-label="Fecha y hora">{fechaHora(l.fecha_hora)}</td>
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
