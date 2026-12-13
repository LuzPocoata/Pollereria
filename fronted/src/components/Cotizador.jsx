import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import ClienteLayout from './ClienteLayout';
import api, { mensajeError } from '../api';
import { API_URL } from '../config';
import { bs } from '../utils/formato';

export default function Cotizador() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [producto, setProducto] = useState(null);
    const [form, setForm] = useState({
        metros: '6', vastas: 10, alto_falda: '',
        cintura: localStorage.getItem('cintura_habitual') || '',
        cantidad_adornos: 0
    });
    const [resumen, setResumen] = useState(false); // muestra la confirmación del pedido
    const [enviando, setEnviando] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        axios.get(`${API_URL}/productos`).then(res => {
            setProducto(res.data.find(p => p.id === parseInt(id)) || false);
        });
    }, [id]);

    const calcularTotal = () => {
        if (!producto) return 0;
        const metros = parseInt(form.metros);
        const vastas = parseInt(form.vastas) || 0;
        const adornos = parseInt(form.cantidad_adornos) || 0;
        let t = parseFloat(producto.precio_base);
        if (metros > 6) t += (metros - 6) * parseFloat(producto.precio_metro);
        if (vastas > 10) t += Math.floor((vastas - 10) / 5) * parseFloat(producto.precio_vasta);
        if (adornos > 0) t += adornos * ((metros === 6 || metros === 7) ? 20 : 25);
        return t;
    };
    const total = calcularTotal();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    // Paso 1: validar la ficha técnica y mostrar el resumen
    const revisar = (e) => {
        e.preventDefault();
        setError('');
        const alto = parseFloat(form.alto_falda), cint = parseFloat(form.cintura), vastas = parseInt(form.vastas);
        if (!(alto >= 30 && alto <= 120)) return setError('El alto de la falda debe estar entre 30 y 120 cm.');
        if (!(cint >= 40 && cint <= 200)) return setError('La cintura debe estar entre 40 y 200 cm.');
        if (!(vastas >= 10 && vastas <= 60)) return setError('Las vastas deben estar entre 10 y 60.');
        if (parseInt(form.cantidad_adornos) < 0 || parseInt(form.cantidad_adornos) > 50) return setError('Cantidad de adornos inválida (0 a 50).');
        setResumen(true);
    };

    // Paso 2: la clienta confirma y se envía el pedido
    const enviarPedido = async () => {
        setEnviando(true);
        setError('');
        try {
            await api.post('/cotizaciones', {
                producto_id: producto.id,
                metros: parseInt(form.metros),
                vastas: parseInt(form.vastas),
                alto_falda: parseFloat(form.alto_falda),
                cintura: parseFloat(form.cintura),
                cantidad_adornos: parseInt(form.cantidad_adornos) || 0
            });
            alert('¡Pedido enviado! La dueña se contactará contigo. Puedes ver su estado en "Mis Pedidos".');
            navigate('/mis-pedidos');
        } catch (err) {
            setResumen(false);
            setError(mensajeError(err, 'No se pudo enviar el pedido'));
        } finally {
            setEnviando(false);
        }
    };

    if (producto === null) return <div className="container">Cargando producto...</div>;
    if (producto === false) return (
        <ClienteLayout>
            <div className="container" style={{minHeight: 'auto', marginTop: '40px'}}>
                <div className="card"><p>Este producto ya no está disponible.</p>
                    <button className="btn btn-blue" onClick={() => navigate('/catalogo')}>Volver al catálogo</button></div>
            </div>
        </ClienteLayout>
    );

    const fila = (k, v) => (
        <div style={{display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #eee', gap: '10px'}}>
            <span style={{color: '#666'}}>{k}</span><strong style={{textAlign: 'right'}}>{v}</strong>
        </div>
    );

    return (
        <ClienteLayout>
            <div className="container" style={{minHeight: 'auto', marginTop: '40px'}}>
                <div className="card" style={{maxWidth: '500px'}}>
                    <h2>{resumen ? 'Confirma tu pedido' : `Cotizar: ${producto.nombre}`}</h2>
                    <img src={producto.imagen_url} alt={producto.nombre} style={{width: '100%', height: '200px', objectFit: 'cover', borderRadius: '8px', marginBottom: '15px'}} />
                    {producto.descripcion && !resumen && <p style={{fontSize: '14px', color: '#555', marginTop: 0}}>{producto.descripcion}</p>}

                    {error && <div style={{background: '#dc3545', color: 'white', padding: '10px', borderRadius: '4px', marginBottom: '15px', fontSize: '14px'}}>{error}</div>}

                    {!resumen ? (
                        <form onSubmit={revisar}>
                            <div className="input-group">
                                <span>Metros</span>
                                <select name="metros" onChange={handleChange} value={form.metros}>
                                    <option value="6">6 metros</option><option value="7">7 metros</option>
                                    <option value="8">8 metros</option><option value="9">9 metros</option>
                                </select>
                            </div>
                            <div className="input-group">
                                <span>Vastas</span>
                                <input type="number" name="vastas" value={form.vastas} onChange={handleChange} min="10" max="60" step="5" required />
                            </div>
                            <div className="input-group">
                                <span>Alto (cm)</span>
                                <input type="number" step="0.1" name="alto_falda" value={form.alto_falda} placeholder="Alto de falda" onChange={handleChange} min="30" max="120" required />
                            </div>
                            <div className="input-group">
                                <span>Cintura (cm)</span>
                                <input type="number" step="0.1" name="cintura" value={form.cintura} placeholder="Cintura" onChange={handleChange} min="40" max="200" required />
                            </div>
                            <div className="input-group">
                                <span>Adornos</span>
                                <input type="number" name="cantidad_adornos" value={form.cantidad_adornos} onChange={handleChange} min="0" max="50" />
                            </div>
                            <p style={{fontSize: '13px', color: '#666', margin: '5px 0'}}>
                                * Tela: {producto.tipo_tela} ({producto.color_tela}). Base: 6m y 10 vastas. Adornos: Bs 20 (6-7m) o Bs 25 (8-9m).
                            </p>
                            <h3 style={{textAlign: 'right', color: '#28a745', margin: '15px 0'}}>Total: {bs(total)}</h3>
                            <button type="submit" className="btn btn-green">Revisar pedido</button>
                            <button type="button" onClick={() => navigate('/catalogo')} className="btn btn-gray">Cancelar</button>
                        </form>
                    ) : (
                        <div>
                            <p style={{fontSize: '14px', color: '#555'}}>Revisa los datos antes de enviar. Si algo no es correcto, puedes editarlos.</p>
                            {fila('Diseño', producto.nombre)}
                            {fila('Tela', `${producto.tipo_tela} - ${producto.color_tela}`)}
                            {fila('Metraje', `${form.metros} metros`)}
                            {fila('Vastas', form.vastas)}
                            {fila('Alto de falda', `${form.alto_falda} cm`)}
                            {fila('Cintura', `${form.cintura} cm`)}
                            {fila('Adornos', form.cantidad_adornos || 0)}
                            <h3 style={{textAlign: 'right', color: '#28a745', margin: '15px 0'}}>Cotización: {bs(total)}</h3>
                            <button className="btn btn-green" onClick={enviarPedido} disabled={enviando}>{enviando ? 'Enviando...' : 'Confirmar y enviar pedido'}</button>
                            <button className="btn btn-gray" onClick={() => setResumen(false)} disabled={enviando}>Editar datos</button>
                        </div>
                    )}
                </div>
            </div>
        </ClienteLayout>
    );
}
