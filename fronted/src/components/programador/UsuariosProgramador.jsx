import { useState, useEffect, useCallback } from 'react';
import api, { mensajeError } from '../../api';
import { fechaHora } from '../../utils/formato';

const VACIO = { nombre: '', email: '', celular: '', rol: 'dueno', password: '' };
const ROLES = { cliente: 'Cliente', dueno: 'Dueño', programador: 'Programador' };

// Administración de cuentas: crear (cualquier rol), cambiar rol, activar/desactivar, desbloquear y cambiar contraseña
export default function UsuariosProgramador() {
    const [datos, setDatos] = useState(null);
    const [buscar, setBuscar] = useState('');
    const [pagina, setPagina] = useState(1);
    const [form, setForm] = useState(VACIO);
    const [verForm, setVerForm] = useState(false);
    const [aviso, setAviso] = useState({ tipo: '', texto: '' });

    const cargar = useCallback(async () => {
        try {
            const res = await api.get('/programador/tablas/usuarios', { params: { buscar: buscar || undefined, pagina } });
            setDatos(res.data);
        } catch (err) { setAviso({ tipo: 'peligro', texto: mensajeError(err, 'No se pudieron cargar los usuarios') }); }
    }, [buscar, pagina]);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { cargar(); }, [cargar]);

    const accion = async (fn, textoOk) => {
        try { const r = await fn(); setAviso({ tipo: 'ok', texto: textoOk || r?.data?.mensaje || 'Hecho.' }); cargar(); }
        catch (err) { setAviso({ tipo: 'peligro', texto: mensajeError(err) }); }
    };

    const crear = async (e) => {
        e.preventDefault();
        await accion(() => api.post('/programador/usuarios', form), 'Cuenta creada.');
        setForm(VACIO); setVerForm(false);
    };

    const cambiarRol = (u, rol) => accion(() => api.patch(`/programador/tablas/usuarios/${u.id}`, { rol }), 'Rol actualizado.');
    const alternar = (u) => window.confirm(u.estado ? '¿Desactivar esta cuenta? No podrá iniciar sesión.' : '¿Activar esta cuenta?') && accion(() => api.delete(`/programador/tablas/usuarios/${u.id}`));
    const desbloquear = (u) => accion(() => api.post(`/programador/usuarios/${u.id}/desbloquear`));
    const cambiarClave = (u) => {
        const nueva = window.prompt(`Nueva contraseña para ${u.email}\n(debe ser Fuerte: 8+ caracteres, mayúsculas, minúsculas, número y símbolo)`);
        if (nueva) accion(() => api.post(`/programador/usuarios/${u.id}/password`, { password: nueva }));
    };

    return (
        <>
            {aviso.texto && <div className={`aviso ${aviso.tipo}`}>{aviso.texto}</div>}
            <div className="filtros">
                <input type="text" placeholder="Buscar por nombre, correo o celular" value={buscar} onChange={e => { setBuscar(e.target.value); setPagina(1); }} style={{minWidth: '260px'}} />
                <button className="btn btn-green" style={{width: 'auto', margin: 0, padding: '9px 16px'}} onClick={() => setVerForm(v => !v)}>{verForm ? 'Cerrar' : '➕ Crear cuenta'}</button>
                {datos && <span style={{color: '#666', fontSize: '14px'}}>{datos.total} usuario(s)</span>}
            </div>

            {verForm && (
                <form className="form-panel" onSubmit={crear} style={{border: '2px solid #0056b3'}}>
                    <h3>Nueva cuenta</h3>
                    <div className="form-grid">
                        <div><label>Nombre *</label><input value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} required minLength={3} /></div>
                        <div><label>Correo *</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
                        <div><label>Celular</label><input value={form.celular} onChange={e => setForm({ ...form, celular: e.target.value.replace(/\D/g, '').slice(0, 8) })} placeholder="71234567" /></div>
                        <div><label>Rol *</label><select value={form.rol} onChange={e => setForm({ ...form, rol: e.target.value })}>{Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
                        <div><label>Contraseña inicial * (Fuerte)</label><input type="text" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={8} placeholder="Ej: Abcdef1!x" /></div>
                    </div>
                    <button type="submit" className="btn btn-green" style={{width: 'auto', margin: '15px 0 0', padding: '10px 22px'}}>Crear cuenta</button>
                </form>
            )}

            {!datos ? <p>Cargando...</p> : (
                <div className="tabla-wrap">
                    <table className="tabla apilada">
                        <thead><tr><th>Usuario</th><th>Celular</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead>
                        <tbody>
                            {datos.filas.length === 0 && <tr><td colSpan="5" style={{textAlign: 'center', color: '#666'}}>Sin usuarios.</td></tr>}
                            {datos.filas.map(u => {
                                const bloqueado = u.bloqueado_hasta && new Date(u.bloqueado_hasta) > new Date();
                                return (
                                    <tr key={u.id} style={{opacity: u.estado ? 1 : 0.5}}>
                                        <td data-label="Usuario"><strong>{u.nombre}</strong><br /><small>{u.email}</small></td>
                                        <td data-label="Celular">{u.celular || '-'}</td>
                                        <td data-label="Rol">
                                            <select value={u.rol} onChange={e => cambiarRol(u, e.target.value)} style={{padding: '6px', borderRadius: '4px', border: '1px solid #ccc'}}>
                                                {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                            </select>
                                        </td>
                                        <td data-label="Estado">
                                            <span className="badge" style={{background: u.estado ? '#28a745' : '#dc3545'}}>{u.estado ? 'Activo' : 'Inactivo'}</span>
                                            {bloqueado && <><br /><small style={{color: '#b8860b'}}>Bloqueado hasta {fechaHora(u.bloqueado_hasta)}</small></>}
                                        </td>
                                        <td data-label="" style={{whiteSpace: 'normal'}}>
                                            <div style={{display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end'}}>
                                                {bloqueado && <button onClick={() => desbloquear(u)} className="btn btn-blue" style={{width: 'auto', margin: 0, padding: '6px 10px'}}>Desbloquear</button>}
                                                <button onClick={() => cambiarClave(u)} className="btn" style={{width: 'auto', margin: 0, padding: '6px 10px', background: '#ffc107', color: '#333'}}>Contraseña</button>
                                                <button onClick={() => alternar(u)} className={`btn ${u.estado ? 'btn-red' : 'btn-blue'}`} style={{width: 'auto', margin: 0, padding: '6px 10px'}}>{u.estado ? 'Desactivar' : 'Activar'}</button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {datos && datos.paginas > 1 && (
                <div className="filtros" style={{justifyContent: 'center', marginTop: '16px'}}>
                    <button className="chip" disabled={pagina <= 1} onClick={() => setPagina(p => p - 1)}>← Anterior</button>
                    <span>Página {datos.pagina} de {datos.paginas}</span>
                    <button className="chip" disabled={pagina >= datos.paginas} onClick={() => setPagina(p => p + 1)}>Siguiente →</button>
                </div>
            )}
        </>
    );
}
