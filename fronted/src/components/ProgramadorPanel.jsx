import { useState, useEffect, useCallback } from 'react';
import ProgramadorLayout from './ProgramadorLayout';
import api, { mensajeError } from '../api';
import { fechaHora } from '../utils/formato';
import TablasProgramador from './programador/TablasProgramador';
import UsuariosProgramador from './programador/UsuariosProgramador';
import ActividadProgramador from './programador/ActividadProgramador';
import ModulosProgramador from './programador/ModulosProgramador';

const mb = (b) => (b >= 1048576 ? `${(b / 1048576).toFixed(2)} MB` : `${(b / 1024).toFixed(1)} KB`);

export default function ProgramadorPanel() {
    const [pestana, setPestana] = useState('estado');
    const [estado, setEstado] = useState(null);
    const [errores, setErrores] = useState([]);
    const [respaldos, setRespaldos] = useState([]);
    const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
    const [ocupado, setOcupado] = useState(false);

    const cargar = useCallback(async () => {
        try {
            const [e, er, r] = await Promise.all([api.get('/programador/estado'), api.get('/programador/errores'), api.get('/programador/respaldos')]);
            setEstado(e.data); setErrores(er.data); setRespaldos(r.data);
        } catch (err) {
            setMensaje({ tipo: 'peligro', texto: mensajeError(err, 'No se pudo cargar el panel') });
        }
    }, []);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { cargar(); }, [cargar]);

    const crearRespaldo = async () => {
        setOcupado(true);
        try {
            await api.post('/programador/respaldos');
            setMensaje({ tipo: 'ok', texto: 'Respaldo creado correctamente.' });
            cargar();
        } catch (err) { setMensaje({ tipo: 'peligro', texto: mensajeError(err, 'No se pudo crear el respaldo') }); }
        finally { setOcupado(false); }
    };

    const descargar = async (r) => {
        try {
            const res = await api.get(`/programador/respaldos/${r.id}/descargar`, { responseType: 'blob' });
            const url = URL.createObjectURL(res.data);
            const a = document.createElement('a');
            a.href = url; a.download = `respaldo-pollereria-${r.id}.json`; a.click();
            URL.revokeObjectURL(url);
        } catch (err) { setMensaje({ tipo: 'peligro', texto: mensajeError(err, 'No se pudo descargar') }); }
    };

    const limpiarErrores = async () => {
        if (!window.confirm('¿Limpiar toda la bitácora de errores?')) return;
        try { await api.delete('/programador/errores'); cargar(); }
        catch (err) { setMensaje({ tipo: 'peligro', texto: mensajeError(err) }); }
    };

    const pestanas = [['estado', 'Estado del sistema'], ['tablas', 'Base de datos'], ['usuarios', 'Usuarios'], ['actividad', 'Actividad'], ['errores', `Errores (${errores.length})`], ['respaldos', 'Respaldos'], ['modulos', 'Módulos']];

    return (
        <ProgramadorLayout>
            <div className="panel">
                <h2>Panel del Programador</h2>
                <div className="filtros">
                    {pestanas.map(([k, t]) => <button key={k} className={`chip ${pestana === k ? 'activo' : ''}`} onClick={() => setPestana(k)}>{t}</button>)}
                    <button className="btn btn-gray" style={{width: 'auto', margin: 0, padding: '8px 14px'}} onClick={cargar}>🔄 Actualizar</button>
                </div>
                {mensaje.texto && <div className={`aviso ${mensaje.tipo}`}>{mensaje.texto}</div>}

                {pestana === 'estado' && estado && (
                    <>
                        <div className="tarjetas">
                            <div className="tarjeta-dato verde"><small>Servidor</small><strong>{estado.servidor.entorno}</strong></div>
                            <div className="tarjeta-dato"><small>Node.js</small><strong>{estado.servidor.node}</strong></div>
                            <div className="tarjeta-dato amarillo"><small>Base de datos · respuesta {estado.baseDatos.latenciaMs} ms</small><strong style={{fontSize: '15px'}}>{estado.baseDatos.motor}</strong></div>
                            <div className="tarjeta-dato rojo"><small>Errores registrados</small><strong>{errores.length}</strong></div>
                        </div>
                        <div className="tabla-wrap">
                            <table className="tabla apilada">
                                <thead><tr><th>Tabla</th><th className="num">Registros</th><th className="num">Tamaño</th></tr></thead>
                                <tbody>{estado.baseDatos.tablas.map(t => (
                                    <tr key={t.tabla}><td data-label="Tabla">{t.tabla}</td><td data-label="Registros" className="num">{t.registros}</td><td data-label="Tamaño" className="num">{mb(t.bytes)}</td></tr>
                                ))}</tbody>
                            </table>
                        </div>
                    </>
                )}

                {pestana === 'errores' && (
                    <>
                        <div className="filtros"><button className="btn btn-red" style={{width: 'auto', margin: 0, padding: '8px 16px'}} onClick={limpiarErrores} disabled={errores.length === 0}>Limpiar bitácora</button></div>
                        <div className="tabla-wrap">
                            <table className="tabla apilada">
                                <thead><tr><th>Fecha</th><th>Método</th><th>Ruta</th><th>HTTP</th><th>Mensaje</th></tr></thead>
                                <tbody>
                                    {errores.length === 0 && <tr><td colSpan="5" style={{textAlign: 'center', color: '#666'}}>Sin errores registrados 🎉</td></tr>}
                                    {errores.map(e => (
                                        <tr key={e.id}><td data-label="Fecha">{fechaHora(e.fecha)}</td><td data-label="Método">{e.metodo}</td><td data-label="Ruta">{e.ruta}</td><td data-label="HTTP">{e.estado_http}</td><td data-label="Mensaje" style={{maxWidth: '380px', wordBreak: 'break-word'}}>{e.mensaje}</td></tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {pestana === 'respaldos' && (
                    <>
                        <div className="aviso ok">Se crea un respaldo automático cada domingo. Se conservan los últimos 8. También puedes crear uno manual y descargarlo (JSON).</div>
                        <div className="filtros"><button className="btn btn-green" style={{width: 'auto', margin: 0, padding: '10px 20px'}} onClick={crearRespaldo} disabled={ocupado}>{ocupado ? 'Creando...' : '💾 Crear respaldo ahora'}</button></div>
                        <div className="tabla-wrap">
                            <table className="tabla apilada">
                                <thead><tr><th>N°</th><th>Fecha</th><th>Tipo</th><th>Contenido</th><th></th></tr></thead>
                                <tbody>
                                    {respaldos.length === 0 && <tr><td colSpan="5" style={{textAlign: 'center', color: '#666'}}>Aún no hay respaldos.</td></tr>}
                                    {respaldos.map(r => (
                                        <tr key={r.id}>
                                            <td data-label="N°">{r.id}</td><td data-label="Fecha">{fechaHora(r.fecha)}</td>
                                            <td data-label="Tipo"><span className="badge" style={{background: r.tipo === 'automatico' ? '#6f42c1' : '#0056b3'}}>{r.tipo}</span></td>
                                            <td data-label="Contenido"><small>{Object.entries(r.resumen).map(([k, v]) => `${k}: ${v}`).join(' · ')}</small></td>
                                            <td data-label=""><button className="btn btn-blue" style={{width: 'auto', margin: 0, padding: '6px 14px'}} onClick={() => descargar(r)}>⬇️ Descargar</button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {pestana === 'tablas' && <TablasProgramador />}
                {pestana === 'usuarios' && <UsuariosProgramador />}
                {pestana === 'actividad' && <ActividadProgramador />}
                {pestana === 'modulos' && <ModulosProgramador />}
            </div>
        </ProgramadorLayout>
    );
}
