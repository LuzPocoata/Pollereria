import { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import ClienteLayout from './ClienteLayout';

export default function Cotizador() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [producto, setProducto] = useState(null);
    const [form, setForm] = useState({ metros: "6", vastas: 10, alto_falda: '', cintura: '', cantidad_adornos: 0 });
    const [total, setTotal] = useState(0);
    const token = localStorage.getItem('token');

    useEffect(() => {
        axios.get('http://localhost:3001/productos').then(res => {
            const prod = res.data.find(p => p.id === parseInt(id));
            setProducto(prod);
        });
    }, [id]);

    useEffect(() => {
        if (!producto) return;
        
        let precioBase = parseFloat(producto.precio_base);
        let precioMetro = parseFloat(producto.precio_metro);
        let precioVasta = parseFloat(producto.precio_vasta);

        let metrosNum = parseInt(form.metros); 
        let vastasNum = parseInt(form.vastas) || 0;
        let adornosNum = parseInt(form.cantidad_adornos) || 0;

        let t = precioBase;

        if (metrosNum > 6) t += (metrosNum - 6) * precioMetro;
        if (vastasNum > 10) t += Math.floor((vastasNum - 10) / 5) * precioVasta;
        if (adornosNum > 0) {
            let costoAdornoUnitario = (metrosNum === 6 || metrosNum === 7) ? 20 : 25;
            t += (adornosNum * costoAdornoUnitario);
        }
        
        setTotal(t);
    }, [form, producto]);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Enviamos todo con formato correcto (números)
            await axios.post('http://localhost:3001/cotizaciones', 
                { 
                    producto_id: producto.id, 
                    metros: parseInt(form.metros),
                    vastas: parseInt(form.vastas),
                    alto_falda: parseFloat(form.alto_falda), 
                    cintura: parseFloat(form.cintura),
                    cantidad_adornos: parseInt(form.cantidad_adornos)
                }, 
                { headers: { Authorization: `Bearer ${token}` } }
            );
            
            alert('¡Cotización guardada exitosamente! Puedes verla en la sección "Mis Pedidos".');
            navigate('/mis-pedidos');
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.detalle || 'Error al guardar la cotización');
        }
    };

    if (!producto) return <div className="container">Cargando producto...</div>;

    return (
        <ClienteLayout>
            <div className="container" style={{minHeight: 'auto', marginTop: '40px'}}>
                <div className="card" style={{maxWidth:'500px'}}>
                    <h2>Cotizar: {producto.nombre}</h2>
                    <img src={producto.imagen_url.startsWith('/uploads') ? `http://localhost:3001${producto.imagen_url}` : producto.imagen_url} alt={producto.nombre} style={{width:'100%', height:'200px', objectFit:'cover', borderRadius:'8px', marginBottom:'15px'}} />
                    
                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <span>Metros</span>
                            <select name="metros" onChange={handleChange} value={form.metros}>
                                <option value="6">6 metros</option>
                                <option value="7">7 metros</option>
                                <option value="8">8 metros</option>
                                <option value="9">9 metros</option>
                            </select>
                        </div>
                        <div className="input-group">
                            <span>Vastas</span>
                            <input type="number" name="vastas" value={form.vastas} onChange={handleChange} min="10" step="5" required />
                        </div>
                        <div className="input-group">
                            <span>Alto (cm)</span>
                            <input type="number" step="0.1" name="alto_falda" placeholder="Alto de falda" onChange={handleChange} required />
                        </div>
                        <div className="input-group">
                            <span>Cintura (cm)</span>
                            <input type="number" step="0.1" name="cintura" placeholder="Cintura" onChange={handleChange} required />
                        </div>
                        <div className="input-group">
                            <span>Adornos</span>
                            <input type="number" name="cantidad_adornos" value={form.cantidad_adornos} onChange={handleChange} min="0" />
                        </div>
                        
                        <p style={{fontSize:'13px', color:'#666', margin:'5px 0'}}>
                            * Base: 6m, 10 vastas (330 Bs). Adornos: Bs 20 (6-7m) o Bs 25 (8-9m).
                        </p>
                        
                        <h3 style={{textAlign:'right', color:'#28a745', margin:'15px 0'}}>Total: Bs {total.toFixed(2)}</h3>
                        
                        <button type="submit" className="btn btn-green">Guardar Cotización</button>
                        <button type="button" onClick={() => navigate('/catalogo')} className="btn btn-gray">Cancelar</button>
                    </form>
                </div>
            </div>
        </ClienteLayout>
    );
}