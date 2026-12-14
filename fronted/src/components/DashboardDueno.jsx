import { useState, useEffect } from 'react';
import axios from 'axios';
import DuenoLayout from './DuenoLayout';
import { API_URL } from '../config';
import AccionesDocumento from './AccionesDocumento';
import { pdfProductosHabilitados } from '../utils/documentos';

const VACIO = { nombre: '', tipo_tela: '', color_tela: '', descripcion: '', precio_base: '', precio_metro: '', precio_vasta: '' };

export default function DashboardDueno() {
    const [productos, setProductos] = useState([]);
    const [form, setForm] = useState(VACIO);
    const [imagenFile, setImagenFile] = useState(null);
    const [telas, setTelas] = useState([]); // tipos de tela que administra el programador
    
    // Estado para saber si estamos editando
    const [editandoId, setEditandoId] = useState(null); 
    
    const token = localStorage.getItem('token');

    const cargarDatos = () => {
        axios.get(`${API_URL}/productos/todos`, { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setProductos(res.data))
            .catch(err => console.error(err));
    };

    useEffect(() => { cargarDatos(); }, []);
    useEffect(() => {
        axios.get(`${API_URL}/telas`, { headers: { Authorization: `Bearer ${token}` } })
            .then(res => setTelas(res.data)).catch(() => {});
    }, [token]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleFileChange = (e) => {
        setImagenFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const formData = new FormData();
        formData.append('nombre', form.nombre);
        formData.append('tipo_tela', form.tipo_tela);
        formData.append('color_tela', form.color_tela);
        formData.append('precio_base', form.precio_base);
        formData.append('descripcion', form.descripcion);
        if (form.precio_metro !== '') formData.append('precio_metro', form.precio_metro);
        if (form.precio_vasta !== '') formData.append('precio_vasta', form.precio_vasta);
        if (imagenFile) {
            formData.append('imagen', imagenFile);
        }

        try {
            if (editandoId) {
                // Si estamos editando, usamos PATCH
                await axios.patch(`${API_URL}/productos/${editandoId}`, formData, { 
                    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } 
                });
                alert('Producto actualizado exitosamente');
            } else {
                // Si no, creamos un nuevo producto
                await axios.post(`${API_URL}/productos`, formData, { 
                    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } 
                });
                alert('Producto agregado exitosamente');
            }
            
            // Limpiar formulario y estado
            cargarDatos();
            setForm(VACIO);
            setImagenFile(null);
            setEditandoId(null);
            document.getElementById('fileInput').value = null; // Limpiar input file

        } catch (err) {
            alert(err.response?.data?.mensaje || 'Error en la operación');
        }
    };

    // Función para preparar el formulario y entrar en modo edición
    const handleEditarClick = (producto) => {
        setForm({
            nombre: producto.nombre,
            tipo_tela: producto.tipo_tela,
            color_tela: producto.color_tela,
            descripcion: producto.descripcion || '',
            precio_base: producto.precio_base,
            precio_metro: producto.precio_metro ?? '',
            precio_vasta: producto.precio_vasta ?? ''
        });
        setEditandoId(producto.id);
        setImagenFile(null);
        window.scrollTo(0, 0); // Subir al formulario
    };

    const cancelarEdicion = () => {
        setForm(VACIO);
        setEditandoId(null);
        setImagenFile(null);
        document.getElementById('fileInput').value = null;
    };

    const cambiarEstado = async (id) => {
        if (!window.confirm('¿Seguro que deseas cambiar el estado de este producto?')) return;
        try {
            await axios.delete(`${API_URL}/productos/${id}`, { headers: { Authorization: `Bearer ${token}` } });
            cargarDatos();
        } catch {
            alert('Error al cambiar estado');
        }
    };

    return (
        <DuenoLayout>
            <div className="dashboard-container" style={{justifyContent: 'center'}}>
                <div className="card" style={{maxWidth:'450px', margin:0, border: editandoId ? '2px solid #0056b3' : 'none'}}>
                    <h3>{editandoId ? 'Editar Pollera' : 'Agregar Nueva Pollera'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <input type="text" name="nombre" placeholder="Nombre" minLength={3} maxLength={100} onChange={handleChange} value={form.nombre} required />
                        </div>
                        <div className="input-group">
                            <input type="text" name="tipo_tela" placeholder="Tipo de tela (elige o escribe)" list="lista-telas" onChange={handleChange} value={form.tipo_tela} required />
                            <datalist id="lista-telas">{telas.map(t => <option key={t.id} value={t.nombre} />)}</datalist>
                        </div>
                        <div className="input-group">
                            <input type="text" name="color_tela" placeholder="Color" onChange={handleChange} value={form.color_tela} required />
                        </div>
                        <div className="input-group">
                            <textarea name="descripcion" placeholder="Descripción del diseño" onChange={handleChange} value={form.descripcion} maxLength={500} rows={3} style={{border: 'none', padding: '10px', flex: 1, outline: 'none', fontSize: '14px', fontFamily: 'inherit', resize: 'vertical'}} />
                        </div>
                        <div className="input-group">
                            <input type="number" name="precio_base" placeholder="Precio Base (Bs)" onChange={handleChange} value={form.precio_base} min="1" step="0.01" required />
                        </div>
                        <div className="input-group">
                            <input type="number" name="precio_metro" placeholder="Precio por metro extra (Bs)" onChange={handleChange} value={form.precio_metro} min="0" step="0.01" />
                        </div>
                        <div className="input-group">
                            <input type="number" name="precio_vasta" placeholder="Precio por bloque de vastas (Bs)" onChange={handleChange} value={form.precio_vasta} min="0" step="0.01" />
                        </div>
                        
                        <div className="input-group" style={{ padding: '10px', background: '#eee', flexDirection: 'column' }}>
                            <label style={{ width: '100%', fontSize: '14px', color: '#333' }}>
                                {editandoId ? 'Cambiar Imagen (opcional):' : 'Seleccionar Imagen:'}
                                <input 
                                    id="fileInput"
                                    type="file" 
                                    accept="image/*" 
                                    onChange={handleFileChange} 
                                    style={{ marginTop: '10px', width: '100%' }}
                                />
                            </label>
                        </div>

                        <button type="submit" className={`btn ${editandoId ? 'btn-green' : 'btn-blue'}`}>
                            {editandoId ? 'Guardar Cambios' : 'Agregar al Catálogo'}
                        </button>

                        {editandoId && (
                            <button type="button" onClick={cancelarEdicion} className="btn btn-gray">
                                Cancelar Edición
                            </button>
                        )}
                    </form>
                </div>
            </div>

            <div style={{padding:'20px', maxWidth:'900px', margin:'0 auto'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px'}}>
                    <h3>Lista de Productos</h3>
                    <AccionesDocumento
                        generarDoc={() => pdfProductosHabilitados(productos.filter(p => p.estado), localStorage.getItem('nombre') || '')}
                        nombreArchivo="productos-habilitados.pdf"
                        deshabilitado={!productos.some(p => p.estado)}
                    />
                </div>
                
                <ul className="list-group" style={{marginTop: '15px'}}>
                    {productos.map(p => (
                        <li key={p.id} style={{opacity: p.estado ? 1 : 0.5, background: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', marginBottom: '10px', borderRadius: '8px', border: '1px solid #eee'}}>
                            <div>
                                <strong style={{fontSize: '16px'}}>{p.nombre}</strong> - Bs {p.precio_base} <br/>
                                <small style={{color:'#666'}}>Tela: {p.tipo_tela} | Color: {p.color_tela}</small> <br/>
                                <span style={{
                                    fontSize:'12px', fontWeight:'bold', padding: '2px 6px', borderRadius: '4px',
                                    color: 'white',
                                    background: p.estado ? '#28a745' : '#dc3545'
                                }}>
                                    {p.estado ? 'ACTIVO' : 'INHABILITADO'}
                                </span>
                            </div>
                            
                            {/* BOTONES DE ACCIÓN */}
                            <div style={{display: 'flex', gap: '5px'}}>
                                <button 
                                    onClick={() => handleEditarClick(p)} 
                                    className="btn" 
                                    style={{width:'auto', padding:'8px 15px', margin:0, fontSize: '14px', background: '#ffc107', color: '#333'}}
                                >
                                    Editar
                                </button>
                                <button 
                                    onClick={() => cambiarEstado(p.id)} 
                                    className={`btn ${p.estado ? 'btn-red' : 'btn-blue'}`} 
                                    style={{width:'auto', padding:'8px 15px', margin:0, fontSize: '14px'}}
                                >
                                    {p.estado ? 'Inhabilitar' : 'Habilitar'}
                                </button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </DuenoLayout>
    );
}