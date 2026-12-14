import { useState, useEffect, useCallback } from 'react';
import api, { mensajeError } from '../../api';
import { fechaHora } from '../../utils/formato';

const ENTIDADES = ['productos', 'telas', 'cotizaciones', 'usuarios', 'proveedores', 'ventas', 'configuracion', 'respaldos', 'logs_errores'];

// Bitácora de actividad del sistema: quién hizo qué y cuándo
export default function ActividadProgramador() {
    const [filas, setFilas] = useState(null);
    const [entidad, setEntidad] = useState('');
    const [buscar, setBuscar] = useState('');
    const [error, setError] = useState('');

    const cargar = useCallback(async () => {
        try {
            const res = await api.get('/programador/actividad', { params: { entidad: entidad || undefined, buscar: buscar || undefined } });
            setFilas(res.data); setError('');
        } catch (err) { setError(mensajeError(err, 'No se pudo cargar la bitácora')); }
    }, [entidad, buscar]);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { cargar(); }, [cargar]);

    return (
        <>
            <div className="filtros">
                <select value={entidad} onChange={e => setEntidad(e.target.value)}>
                    <option value="">Toda la actividad</option>
                    {ENTIDADES.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
                <input type="text" placeholder="Buscar por usuario o detalle" value={buscar} onChange={e => setBuscar(e.target.value)} style={{minWidth: '240px'}} />
                <button className="btn btn-gray" style={{width: 'auto', margin: 0, padding: '9px 16px'}} onClick={cargar}>🔄 Actualizar</button>
            </div>
            {error && <div className="aviso peligro">{error}</div>}
            {!filas ? <p>Cargando...</p> : (
                <div className="tabla-wrap">
                    <table className="tabla apilada">
                        <thead><tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Dónde</th><th>Detalle</th></tr></thead>
                        <tbody>
                            {filas.length === 0 && <tr><td colSpan="5" style={{textAlign: 'center', color: '#666'}}>Sin actividad registrada.</td></tr>}
                            {filas.map(a => (
                                <tr key={a.id}>
                                    <td data-label="Fecha">{fechaHora(a.fecha)}</td>
                                    <td data-label="Usuario">{a.usuario || '-'}{a.rol && <small style={{color: '#888'}}> ({a.rol})</small>}</td>
                                    <td data-label="Acción"><span className="badge" style={{background: '#0056b3'}}>{a.accion}</span></td>
                                    <td data-label="Dónde">{a.entidad}{a.entidad_id ? ` #${a.entidad_id}` : ''}</td>
                                    <td data-label="Detalle" style={{maxWidth: '360px', wordBreak: 'break-word'}}>{a.detalle}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </>
    );
}
