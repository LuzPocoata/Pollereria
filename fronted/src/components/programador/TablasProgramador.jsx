import { useState, useEffect, useCallback } from 'react';
import api, { mensajeError } from '../../api';
import { fechaHora } from '../../utils/formato';

const TABLAS = [
    ['productos', 'Productos'], ['telas', 'Telas'], ['cotizaciones', 'Pedidos'],
    ['usuarios', 'Usuarios'], ['proveedores', 'Proveedores'], ['ventas', 'Ventas']
];

const mostrar = (v) => {
    if (v === null || v === undefined || v === '') return '-';
    if (typeof v === 'boolean') return v ? 'Sí' : 'No';
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)) return fechaHora(v);
    return String(v);
};

// Gestión de tablas: listar, buscar, crear, editar e inhabilitar (eliminación lógica) y exportar a CSV
export default function TablasProgramador() {
    const [tabla, setTabla] = useState('productos');
    const [datos, setDatos] = useState(null);
    const [buscar, setBuscar] = useState('');
    const [pagina, setPagina] = useState(1);
    const [form, setForm] = useState(null);       // null = cerrado | { id|null, valores }
    const [aviso, setAviso] = useState({ tipo: '', texto: '' });

    const cargar = useCallback(async () => {
        try {
            const res = await api.get(`/programador/tablas/${tabla}`, { params: { buscar: buscar || undefined, pagina } });
            setDatos(res.data);
        } catch (err) {
            setAviso({ tipo: 'peligro', texto: mensajeError(err, 'No se pudo cargar la tabla') });
        }
    }, [tabla, buscar, pagina]);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { cargar(); }, [cargar]);

    const cambiarTabla = (t) => { setTabla(t); setPagina(1); setBuscar(''); setForm(null); setAviso({ tipo: '', texto: '' }); setDatos(null); };

    const abrirForm = (fila) => {
        const valores = {};
        datos.campos.forEach(c => { valores[c.campo] = fila ? (fila[c.campo] ?? '') : (c.tipo === 'bool' ? true : ''); });
        setForm({ id: fila ? fila.id : null, valores });
        setAviso({ tipo: '', texto: '' });
    };

    const guardar = async (e) => {
        e.preventDefault();
        const cuerpo = {};
        datos.campos.forEach(c => {
            if (form.id === null && c.tipo === 'bool') return; // al crear, el estado queda activo
            cuerpo[c.campo] = form.valores[c.campo];
        });
        try {
            if (form.id) await api.patch(`/programador/tablas/${tabla}/${form.id}`, cuerpo);
            else await api.post(`/programador/tablas/${tabla}`, cuerpo);
            setAviso({ tipo: 'ok', texto: form.id ? 'Registro actualizado.' : 'Registro creado.' });
            setForm(null);
            cargar();
        } catch (err) {
            setAviso({ tipo: 'peligro', texto: mensajeError(err, 'No se pudo guardar') });
        }
    };

    const alternar = async (fila) => {
        if (!window.confirm('¿Cambiar el estado de este registro? (no se borra, solo se habilita o inhabilita)')) return;
        try {
            const res = await api.delete(`/programador/tablas/${tabla}/${fila.id}`);
            setAviso({ tipo: 'ok', texto: res.data.mensaje });
            cargar();
        } catch (err) {
            setAviso({ tipo: 'peligro', texto: mensajeError(err) });
        }
    };

    const exportar = async () => {
        try {
            const res = await api.get(`/programador/tablas/${tabla}/exportar`, { responseType: 'blob' });
            const url = URL.createObjectURL(res.data);
            const a = document.createElement('a');
            a.href = url; a.download = `${tabla}.csv`; a.click();
            URL.revokeObjectURL(url);
        } catch (err) { setAviso({ tipo: 'peligro', texto: mensajeError(err, 'No se pudo exportar') }); }
    };

    const campoForm = (c) => {
        const v = form.valores[c.campo];
        const cambiar = (nuevo) => setForm({ ...form, valores: { ...form.valores, [c.campo]: nuevo } });
        if (c.tipo === 'bool') return <label style={{display: 'flex', gap: '8px', alignItems: 'center'}}><input type="checkbox" checked={Boolean(v)} onChange={e => cambiar(e.target.checked)} style={{width: 'auto'}} /> {c.etiqueta}</label>;
        if (c.tipo === 'enum') return <select value={v} onChange={e => cambiar(e.target.value)} required>{c.valores.map(x => <option key={x} value={x}>{x}</option>)}</select>;
        return <input type={c.tipo === 'int' || c.tipo === 'num' ? 'number' : 'text'} step={c.tipo === 'num' ? '0.01' : undefined} value={v} onChange={e => cambiar(e.target.value)} required={c.requerido && form.id === null} />;
    };

    return (
        <>
            <div className="filtros">
                {TABLAS.map(([k, t]) => <button key={k} className={`chip ${tabla === k ? 'activo' : ''}`} onClick={() => cambiarTabla(k)}>{t}</button>)}
            </div>

            {aviso.texto && <div className={`aviso ${aviso.tipo}`}>{aviso.texto}</div>}

            <div className="filtros">
                <input type="text" placeholder="Buscar (nombre, correo, número...)" value={buscar} onChange={e => { setBuscar(e.target.value); setPagina(1); }} style={{minWidth: '240px'}} />
                {datos?.puedeCrear && <button className="btn btn-green" style={{width: 'auto', margin: 0, padding: '9px 16px'}} onClick={() => abrirForm(null)}>➕ Nuevo registro</button>}
                <button className="btn btn-gray" style={{width: 'auto', margin: 0, padding: '9px 16px'}} onClick={exportar}>⬇️ Exportar CSV</button>
                {datos && <span style={{color: '#666', fontSize: '14px'}}>{datos.total} registro(s)</span>}
            </div>

            {form && datos && (
                <form className="form-panel" onSubmit={guardar} style={{border: '2px solid #0056b3'}}>
                    <h3>{form.id ? `Editar registro #${form.id}` : `Nuevo registro en ${datos.titulo}`}</h3>
                    <div className="form-grid">
                        {datos.campos.filter(c => !(form.id === null && c.tipo === 'bool')).map(c => (
                            <div key={c.campo}>{c.tipo !== 'bool' && <label>{c.etiqueta}{c.requerido ? ' *' : ''}</label>}{campoForm(c)}</div>
                        ))}
                    </div>
                    <div style={{display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap'}}>
                        <button type="submit" className="btn btn-green" style={{width: 'auto', margin: 0, padding: '10px 22px'}}>Guardar</button>
                        <button type="button" className="btn btn-gray" style={{width: 'auto', margin: 0, padding: '10px 22px'}} onClick={() => setForm(null)}>Cancelar</button>
                    </div>
                </form>
            )}

            {!datos ? <p>Cargando...</p> : (
                <div className="tabla-wrap">
                    <table className="tabla apilada">
                        <thead><tr>{datos.columnas.map(c => <th key={c.campo}>{c.etiqueta}</th>)}<th>Acciones</th></tr></thead>
                        <tbody>
                            {datos.filas.length === 0 && <tr><td colSpan={datos.columnas.length + 1} style={{textAlign: 'center', color: '#666'}}>Sin registros.</td></tr>}
                            {datos.filas.map(f => {
                                const inactivo = f.estado === false;
                                return (
                                    <tr key={f.id} style={{opacity: inactivo ? 0.5 : 1}}>
                                        {datos.columnas.map(c => <td key={c.campo} data-label={c.etiqueta}>{mostrar(f[c.campo])}</td>)}
                                        <td data-label="" style={{whiteSpace: 'nowrap'}}>
                                            {datos.campos.length > 0 && <button onClick={() => abrirForm(f)} className="btn" style={{width: 'auto', margin: '0 5px 0 0', padding: '6px 12px', background: '#ffc107', color: '#333'}}>Editar</button>}
                                            {datos.puedeInhabilitar && <button onClick={() => alternar(f)} className={`btn ${inactivo ? 'btn-blue' : 'btn-red'}`} style={{width: 'auto', margin: 0, padding: '6px 12px'}}>{inactivo ? 'Habilitar' : 'Inhabilitar'}</button>}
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
