import { useState, useEffect, useCallback } from 'react';
import DuenoLayout from './DuenoLayout';
import api, { mensajeError } from '../api';
import { bs } from '../utils/formato';

const VACIO = { nombre: '', contacto: '', telefono: '', tipos_tela: '', precio_compra_metro: '', tiempo_entrega_dias: '' };

export default function ProveedoresDueno() {
    const [proveedores, setProveedores] = useState([]);
    const [form, setForm] = useState(VACIO);
    const [editandoId, setEditandoId] = useState(null);
    const [error, setError] = useState('');

    const cargar = useCallback(() => {
        api.get('/proveedores').then(res => setProveedores(res.data)).catch(err => setError(mensajeError(err)));
    }, []);
    useEffect(() => { cargar(); }, [cargar]);

    const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const guardar = async (e) => {
        e.preventDefault();
        setError('');
        try {
            if (editandoId) await api.patch(`/proveedores/${editandoId}`, form);
            else await api.post('/proveedores', form);
            setForm(VACIO);
            setEditandoId(null);
            cargar();
        } catch (err) {
            setError(mensajeError(err, 'No se pudo guardar el proveedor'));
        }
    };

    const editar = (p) => {
        setForm({
            nombre: p.nombre, contacto: p.contacto || '', telefono: p.telefono || '', tipos_tela: p.tipos_tela,
            precio_compra_metro: p.precio_compra_metro, tiempo_entrega_dias: p.tiempo_entrega_dias
        });
        setEditandoId(p.id);
        window.scrollTo(0, 0);
    };

    const cancelar = () => { setForm(VACIO); setEditandoId(null); setError(''); };

    const cambiarEstado = async (p) => {
        if (!window.confirm(p.estado ? '¿Dar de baja a este proveedor?' : '¿Reactivar a este proveedor?')) return;
        try { await api.delete(`/proveedores/${p.id}`); cargar(); }
        catch (err) { alert(mensajeError(err)); }
    };

    return (
        <DuenoLayout>
            <div className="panel">
                <h2>Proveedores de Telas</h2>

                <form className="form-panel" onSubmit={guardar} style={{border: editandoId ? '2px solid #0056b3' : 'none'}}>
                    <h3>{editandoId ? 'Editar proveedor' : 'Registrar proveedor'}</h3>
                    {error && <div className="aviso peligro">{error}</div>}
                    <div className="form-grid">
                        <div><label>Nombre *</label><input name="nombre" value={form.nombre} onChange={cambiar} required minLength={3} maxLength={100} /></div>
                        <div><label>Persona de contacto</label><input name="contacto" value={form.contacto} onChange={cambiar} maxLength={100} /></div>
                        <div><label>Teléfono</label><input name="telefono" value={form.telefono} onChange={cambiar} pattern="[0-9+\s\-]{7,20}" title="Solo números, 7 a 20 dígitos" /></div>
                        <div><label>Tipos de tela que ofrece *</label><input name="tipos_tela" value={form.tipos_tela} onChange={cambiar} required minLength={3} maxLength={200} placeholder="Terciopelo, tornasol, bordada" /></div>
                        <div><label>Precio de compra por metro (Bs) *</label><input type="number" name="precio_compra_metro" value={form.precio_compra_metro} onChange={cambiar} required min="0" step="0.01" /></div>
                        <div><label>Tiempo de entrega (días) *</label><input type="number" name="tiempo_entrega_dias" value={form.tiempo_entrega_dias} onChange={cambiar} required min="0" max="365" /></div>
                    </div>
                    <div style={{display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap'}}>
                        <button type="submit" className="btn btn-green" style={{width: 'auto', margin: 0, padding: '10px 22px'}}>{editandoId ? 'Guardar cambios' : 'Agregar proveedor'}</button>
                        {editandoId && <button type="button" className="btn btn-gray" style={{width: 'auto', margin: 0, padding: '10px 22px'}} onClick={cancelar}>Cancelar</button>}
                    </div>
                </form>

                <div className="tabla-wrap">
                    <table className="tabla apilada">
                        <thead><tr><th>Proveedor</th><th>Contacto</th><th>Telas</th><th className="num">Compra / metro</th><th className="num">Entrega</th><th>Estado</th><th>Acciones</th></tr></thead>
                        <tbody>
                            {proveedores.length === 0 && <tr><td colSpan="7" style={{textAlign: 'center', color: '#666'}}>Aún no hay proveedores registrados.</td></tr>}
                            {proveedores.map(p => (
                                <tr key={p.id} style={{opacity: p.estado ? 1 : 0.5}}>
                                    <td data-label="Proveedor"><strong>{p.nombre}</strong></td>
                                    <td data-label="Contacto">{p.contacto || '-'}<br /><small>{p.telefono}</small></td>
                                    <td data-label="Telas">{p.tipos_tela}</td>
                                    <td data-label="Compra / metro" className="num">{bs(p.precio_compra_metro)}</td>
                                    <td data-label="Entrega" className="num">{p.tiempo_entrega_dias} días</td>
                                    <td data-label="Estado"><span className="badge" style={{background: p.estado ? '#28a745' : '#dc3545'}}>{p.estado ? 'Activo' : 'De baja'}</span></td>
                                    <td data-label="Acciones" style={{whiteSpace: 'nowrap'}}>
                                        <button onClick={() => editar(p)} className="btn" style={{width: 'auto', margin: '0 5px 0 0', padding: '6px 12px', background: '#ffc107', color: '#333'}}>Editar</button>
                                        <button onClick={() => cambiarEstado(p)} className={`btn ${p.estado ? 'btn-red' : 'btn-blue'}`} style={{width: 'auto', margin: 0, padding: '6px 12px'}}>{p.estado ? 'Dar de baja' : 'Reactivar'}</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </DuenoLayout>
    );
}
