import { useState, useEffect, useCallback } from 'react';
import api, { mensajeError } from '../../api';
import { fechaHora } from '../../utils/formato';

const ESTADO = {
    al_dia: { texto: 'Al día', color: '#28a745' },
    parche: { texto: 'Parche disponible', color: '#17a2b8' },
    menor: { texto: 'Actualización menor', color: '#ffc107', oscuro: true },
    mayor: { texto: 'Versión mayor', color: '#dc3545' },
    desconocido: { texto: 'Sin datos', color: '#6c757d' }
};

// Módulos del sistema: versión instalada frente a la última publicada en npm
export default function ModulosProgramador() {
    const [datos, setDatos] = useState(null);
    const [error, setError] = useState('');
    const [cargando, setCargando] = useState(false);

    const cargar = useCallback(async () => {
        setCargando(true);
        try { const res = await api.get('/programador/modulos'); setDatos(res.data); setError(''); }
        catch (err) { setError(mensajeError(err, 'No se pudo consultar los módulos')); }
        finally { setCargando(false); }
    }, []);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { cargar(); }, [cargar]);

    return (
        <>
            <div className="filtros">
                <button className="btn btn-gray" style={{width: 'auto', margin: 0, padding: '9px 16px'}} onClick={cargar} disabled={cargando}>{cargando ? 'Consultando...' : '🔄 Buscar actualizaciones'}</button>
                {datos && <span style={{color: '#666', fontSize: '14px'}}>Node {datos.node} · consultado {fechaHora(datos.consultado)}</span>}
            </div>
            {error && <div className="aviso peligro">{error}</div>}

            {datos && (
                <>
                    <div className={`aviso ${datos.pendientes ? 'alerta' : 'ok'}`}>
                        {datos.pendientes
                            ? `${datos.pendientes} módulo(s) tienen una versión más nueva. Para actualizar: en tu computadora ejecuta "npm update" dentro de la carpeta backend, prueba que todo funcione y sube los cambios con git. Vercel vuelve a desplegar solo.`
                            : 'Todos los módulos del backend están al día.'}
                    </div>
                    <div className="tabla-wrap">
                        <table className="tabla apilada">
                            <thead><tr><th>Módulo</th><th>Instalada</th><th>Última disponible</th><th>Estado</th></tr></thead>
                            <tbody>
                                {datos.modulos.map(m => {
                                    const e = ESTADO[m.estado] || ESTADO.desconocido;
                                    return (
                                        <tr key={m.nombre}>
                                            <td data-label="Módulo"><strong>{m.nombre}</strong></td>
                                            <td data-label="Instalada">{m.instalada}</td>
                                            <td data-label="Última disponible">{m.ultima || '-'}</td>
                                            <td data-label="Estado"><span className="badge" style={{background: e.color, color: e.oscuro ? '#333' : 'white'}}>{e.texto}</span></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </>
    );
}
